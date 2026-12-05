import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["Input"],
  pin2: ["GND1"],
  pin3: ["Output"],
  pin4: ["GND2"]
} as const

const pinAttributes = {
  pin2: {requiresGround: true},
  pin4: {requiresGround: true}
} as const

export const LPF1005LL50R2400A = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C724003"
  ]
}}
      manufacturerPartNumber="LPF1005LL50R2400A"
      footprint={<footprint>
        <smtpad portHints={["pin1"]} pcbX="-0.500126mm" pcbY="0.000127mm" width="0.2999994mm" height="0.2999994mm" shape="rect" />
<smtpad portHints={["pin2"]} pcbX="0mm" pcbY="-0.250063mm" width="0.2999994mm" height="0.2999994mm" shape="rect" />
<smtpad portHints={["pin3"]} pcbX="0.500126mm" pcbY="0.000127mm" width="0.2999994mm" height="0.2999994mm" shape="rect" />
<smtpad portHints={["pin4"]} pcbX="0mm" pcbY="0.250063mm" width="0.2999994mm" height="0.2999994mm" shape="rect" />
<silkscreenpath route={[{"x":-0.38115240000001904,"y":-0.4998719999998684},{"x":-0.7500112000000172,"y":-0.4998719999998684},{"x":-0.7500112000000172,"y":-0.3810253999999986}]} />
<silkscreenpath route={[{"x":-0.7500112000000172,"y":0.38127939999992577},{"x":-0.7500112000000172,"y":0.5001260000000229}]} />
<silkscreenpath route={[{"x":0.7500111999999035,"y":-0.3810253999999986},{"x":0.7500111999999035,"y":-0.4998719999998684},{"x":0.38115239999990536,"y":-0.4998719999998684}]} />
<silkscreenpath route={[{"x":0.38115239999990536,"y":0.5001260000000229},{"x":0.7500111999999035,"y":0.5001260000000229},{"x":0.7500111999999035,"y":0.38127939999992577}]} />
<silkscreenpath route={[{"x":-0.7500112000000172,"y":0.5001260000000229},{"x":-0.38115240000001904,"y":0.5001260000000229}]} />
<silkscreencircle pcbX="-1.009904mm" pcbY="-0.010033mm" radius="0.08001mm" />
<silkscreentext text="{NAME}" pcbX="-0.1778mm" pcbY="1.508127mm" anchorAlignment="center" fontSize="1mm" />
<fabricationnotepath route={[{"x":-0.40002460000016526,"y":0.09999980000009145},{"x":-0.20002500000009604,"y":0.09999980000009145},{"x":-0.20002500000009604,"y":-0.09999979999997777},{"x":-0.40002460000016526,"y":-0.09999979999997777},{"x":-0.40002460000016526,"y":0.09999980000009145}]} strokeWidth="0mm" isFilled hasStroke={false} />
<courtyardoutline outline={[{"x":-0.9001257000001033,"y":0.650062700000035},{"x":0.9001256999999896,"y":0.650062700000035},{"x":0.9001256999999896,"y":-0.6500626999999213},{"x":-0.9001257000001033,"y":-0.6500626999999213},{"x":-0.9001257000001033,"y":0.650062700000035}]} />
      </footprint>}
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C724003.obj?uuid=3757973647734a2fbe2783f8b1d8b372",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C724003.step?uuid=3757973647734a2fbe2783f8b1d8b372",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0, y: -0.00012700000002041634, z: -0.01 },
      }}
      {...props}
    />
  )
}