"""Keep unreadable and colliding footprint ink on the corresponding assembly layer."""
import json
import sys

import pcbnew


def move_marks(pcb_path, drc_path):
    with open(drc_path) as src:
        report = json.load(src)
    ink_rules = {"silk_overlap", "silk_over_copper", "silk_edge_clearance", "text_height", "text_thickness"}
    hits = {
        item["uuid"] for finding in report["violations"] if finding["type"] in ink_rules
        for item in finding["items"]
    }
    layers = {pcbnew.F_SilkS: pcbnew.F_Fab, pcbnew.B_SilkS: pcbnew.B_Fab}
    board = pcbnew.LoadBoard(pcb_path)
    count = 0
    for fp in board.GetFootprints():
        # Keep a footprint outline together so fragments cannot suggest a wrong orientation.
        graphics = [g for g in fp.GraphicalItems() if g.GetLayer() in layers]
        for group in ([fp.Reference()], [fp.Value()], graphics):
            if any(g.m_Uuid.AsString() in hits for g in group):
                for mark in group:
                    if mark.GetLayer() in layers:
                        mark.SetLayer(layers[mark.GetLayer()])
                        count += 1
    if count:
        pcbnew.SaveBoard(pcb_path, board, True)
    print(f"Moved {count} footprint markings to assembly layers")


if __name__ == "__main__":
    move_marks(*sys.argv[1:])
