"""Compare the tscircuit source netlist with every numbered pad in a KiCad PCB.

Run with KiCad's Python (pcbnew), passing circuit.json and the exported .kicad_pcb.
"""
import argparse
from collections import defaultdict
import json
import sys

import pcbnew


# Numbered pads deliberately left electrically open on the RDS-only stick.
OPEN_PADS = {
    "U1": (3, 4, 18, 21),                     # spare GPIO
    "U2": (7, 21, 22, 23, 24),                # genuine NCs; reserved pins 2–6 are grounded
    "U3": (5, 11),                            # NC and unused INT2
    "U4": (11, 13, 18, 20, 24),               # SHPHLD, NC, NC, USB D+, NC
    "U5": (1, 13, 14, 15, 16, 17, 19, 20),    # NC, audio, unused GPO and mode strap
    "U7": (4,),                               # NC
    "U8": (6, 7, 9, 10),                      # NC
    "J3": (3, 4),                             # FM wire socket mounting tabs
}


def audit(circuit, board):
    ports = {p["source_port_id"]: p for p in circuit if p["type"] == "source_port"}
    names = {c["source_component_id"]: c["name"] for c in circuit if c["type"] == "source_component"}
    groups = {}

    def root(pin):
        while groups.setdefault(pin, pin) != pin:
            groups[pin] = groups[groups[pin]]
            pin = groups[pin]
        return pin

    for item in circuit:
        if item["type"] == "source_trace":
            ids = item["connected_source_port_ids"] + item["connected_source_net_ids"]
        elif item["type"] == "source_component_internal_connection":
            ids = item["source_port_ids"]
        else:
            continue
        for pin in ids[1:]:
            groups[root(pin)] = root(ids[0])

    labels = defaultdict(set)
    for net in circuit:
        if net["type"] == "source_net":
            labels[root(net["source_net_id"])].add(net["name"])
    expected = {}
    members = defaultdict(set)
    for pid, port in ports.items():
        if port["source_component_id"] not in names:  # manually placed vias have no package
            continue
        pad = (names[port["source_component_id"]], str(port["pin_number"]))
        if pad in expected:
            raise ValueError(f"Duplicate source pin {pad}")
        expected[pad] = root(pid)
        members[root(pid)].add(pad)

    actual = {}
    problems = []
    bare = {"J1", "TP1", "TP2", "TP3"}
    for footprint in board.GetFootprints():
        for pad in footprint.Pads():
            if footprint.GetReference() in bare:
                layers = pad.GetLayerSet()
                if layers.Contains(pcbnew.B_Paste) or layers.Contains(pcbnew.F_Paste):
                    problems.append(f"{footprint.GetReference()} has a paste opening")
                if pad.GetNumber() and not (layers.Contains(pcbnew.B_Cu) and layers.Contains(pcbnew.B_Mask)):
                    problems.append(f"{footprint.GetReference()}.{pad.GetNumber()} must expose back copper")
            if not pad.GetNumber():  # unnumbered paste apertures
                continue
            key = (footprint.GetReference(), pad.GetNumber())
            if key in actual:
                raise ValueError(f"Duplicate board pad {key}")
            actual[key] = pad.GetNetname()

    # Connector pin numbers, PMIC rails, clock, programming and RF switch.
    # Check these against their intended functions independently of the source groups.
    for net, pin_list in {
        "V5": "J1.1 U4.17", "VBAT": "J2.1 U4.15 U2.13 U2.20 U2.25 U2.31 TP3.1",
        "VSYS": "U4.16 U5.11", "VDD": "U4.1 U3.9 U3.10 U5.10 U7.1 TP2.1",
        "VDDIO": "U7.5 U7.6 U2.48", "GND": "J1.2 J2.2 U3.7 U8.3 U8.8 ANT1.1 ANT1.2 ANT1.3",
        "DOCK_TX": "J1.3 U8.1 R1.2", "DOCK_RX": "J1.4 U8.2 R2.2",
        "SWDIO": "J1.5 U8.4 U1.25", "SWDCLK": "J1.6 U8.5 U1.26",
        "I2C_SCL": "U1.40 U3.1 U5.7 R4.1", "I2C_SDA": "U1.39 U3.4 U5.8 R3.1",
        "FM_RCLK": "U1.29 U5.9", "VBAT_SENSE": "U1.41",
        "RF_ANT": "ANT1.4 Z301.2", "RF_WIFI": "U6.1", "RF_BLE": "U6.3",
        "RF_COMMON": "U6.5 Z301.1", "RF_SW_CTRL": "U6.6 U2.44",
    }.items():
        for name in pin_list.split():
            if actual.get(tuple(name.split("."))) != net:
                problems.append(f"{name} should connect to {net}")
    for pad in sorted(expected.keys() ^ actual.keys()):
        problems.append(f"{pad} is missing from {'KiCad' if pad in expected else 'tscircuit'}")
    allowed_open = {(ref, str(pin)) for ref, pins in OPEN_PADS.items() for pin in pins}
    seen_open = {pad for pad, net in actual.items() if not net}
    if seen_open != allowed_open:
        problems.append(f"Open-pad list differs at {sorted(seen_open ^ allowed_open)}")

    by_net = defaultdict(set)
    for pad, net in actual.items():
        if net:
            by_net[net].add(pad)
    for group, pads in members.items():
        sample = min(pads)
        if not pads <= actual.keys():
            continue
        net = actual[sample]
        if labels[group] and labels[group] != {net}:
            problems.append(f"{sample} expected {sorted(labels[group])}, got {net!r}")
        if net and by_net[net] != pads:
            problems.append(f"{net} membership differs at {sorted(by_net[net] ^ pads)}")
        if not net and (len(pads) != 1 or sample not in allowed_open):
            problems.append(f"Source group at {sample} has no routed net")
    for message in problems:
        print(message, file=sys.stderr)
    if problems:
        return 1
    print(f"{len(names)} footprints, {len(actual)} numbered pads, {len(by_net)} nets, "
          f"{len(seen_open)} intentional opens. All pin groups match.")
    return 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("circuit_json")
    parser.add_argument("kicad_pcb")
    args = parser.parse_args()
    with open(args.circuit_json) as src:
        circuit = json.load(src)
    sys.exit(audit(circuit, pcbnew.LoadBoard(args.kicad_pcb)))
