import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["pin1"],
  pin2: ["pin2"],
  pin3: ["pin3"],
  pin4: ["pin4"],
  pin5: ["pin5"],
  pin6: ["pin6"],
  pin7: ["pin7"],
  pin8: ["pin8"],
  pin9: ["pin9"],
  pin10: ["pin10"]
} as const

export const HX_PZ1_27_2x5P_TP = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      supplierPartNumbers={{
  "jlcpcb": [
    "C41376037"
  ]
}}
      manufacturerPartNumber="HX PZ1.27-2x5P TP"
      footprint={<footprint>
        <smtpad portHints={["pin10"]} pcbX="2.54mm" pcbY="1.950085mm" width="0.7400036mm" height="2.3999952mm" shape="rect" />
<smtpad portHints={["pin9"]} pcbX="2.54mm" pcbY="-1.950085mm" width="0.7400036mm" height="2.3999952mm" shape="rect" />
<smtpad portHints={["pin8"]} pcbX="1.27mm" pcbY="1.950085mm" width="0.7400036mm" height="2.3999952mm" shape="rect" />
<smtpad portHints={["pin7"]} pcbX="1.27mm" pcbY="-1.950085mm" width="0.7400036mm" height="2.3999952mm" shape="rect" />
<smtpad portHints={["pin6"]} pcbX="0mm" pcbY="1.950085mm" width="0.7400036mm" height="2.3999952mm" shape="rect" />
<smtpad portHints={["pin5"]} pcbX="0mm" pcbY="-1.950085mm" width="0.7400036mm" height="2.3999952mm" shape="rect" />
<smtpad portHints={["pin4"]} pcbX="-1.27mm" pcbY="1.950085mm" width="0.7400036mm" height="2.3999952mm" shape="rect" />
<smtpad portHints={["pin3"]} pcbX="-1.27mm" pcbY="-1.950085mm" width="0.7400036mm" height="2.3999952mm" shape="rect" />
<smtpad portHints={["pin2"]} pcbX="-2.54mm" pcbY="1.950085mm" width="0.7400036mm" height="2.3999952mm" shape="rect" />
<smtpad portHints={["pin1"]} pcbX="-2.54mm" pcbY="-1.950085mm" width="0.7400036mm" height="2.3999952mm" shape="rect" />
<silkscreenpath route={[{"x":3.146170999999981,"y":-1.4999462000000676},{"x":3.3250123999998777,"y":-1.4999462000000676}]} />
<silkscreenpath route={[{"x":3.146170999999981,"y":1.500073200000088},{"x":3.3250123999998777,"y":1.500073200000088}]} />
<silkscreenpath route={[{"x":-3.325012400000105,"y":1.500073200000088},{"x":-3.325012400000105,"y":-1.4999462000000676}]} />
<silkscreenpath route={[{"x":1.876171000000113,"y":-1.4999462000000676},{"x":1.933828999999946,"y":-1.4999462000000676}]} />
<silkscreenpath route={[{"x":0.6061709999999039,"y":-1.4999462000000676},{"x":0.6638290000000779,"y":-1.4999462000000676}]} />
<silkscreenpath route={[{"x":-0.6638289999999643,"y":-1.4999462000000676},{"x":-0.6061710000001312,"y":-1.4999462000000676}]} />
<silkscreenpath route={[{"x":-1.933828999999946,"y":-1.4999462000000676},{"x":-1.8761709999999994,"y":-1.4999462000000676}]} />
<silkscreenpath route={[{"x":-3.325012400000105,"y":-1.4999462000000676},{"x":-3.146170999999981,"y":-1.4999462000000676}]} />
<silkscreenpath route={[{"x":1.876171000000113,"y":1.500073200000088},{"x":1.933828999999946,"y":1.500073200000088}]} />
<silkscreenpath route={[{"x":0.6061709999999039,"y":1.500073200000088},{"x":0.6638290000000779,"y":1.500073200000088}]} />
<silkscreenpath route={[{"x":-0.6638289999999643,"y":1.500073200000088},{"x":-0.6061710000001312,"y":1.500073200000088}]} />
<silkscreenpath route={[{"x":-1.933828999999946,"y":1.500073200000088},{"x":-1.8761709999999994,"y":1.500073200000088}]} />
<silkscreenpath route={[{"x":-3.325012400000105,"y":1.500073200000088},{"x":-3.146170999999981,"y":1.500073200000088}]} />
<silkscreenpath route={[{"x":3.3250123999998777,"y":1.500073200000088},{"x":3.3250123999998777,"y":-1.4999462000000676}]} />
<silkscreencircle pcbX="-3.374898mm" pcbY="-2.379853mm" radius="0.10541mm" />
<silkscreentext text="{NAME}" pcbX="-0.0762mm" pcbY="4.143885mm" anchorAlignment="center" fontSize="1mm" />
<courtyardoutline outline={[{"x":-3.4249999999999545,"y":3.400082599999905},{"x":3.425000000000068,"y":3.400082599999905},{"x":3.425000000000068,"y":-3.400082599999905},{"x":-3.4249999999999545,"y":-3.400082599999905},{"x":-3.4249999999999545,"y":3.400082599999905}]} />
      </footprint>}
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C41376037.obj?uuid=0a68ec6aea114654b8f8ea7cc2410df5",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C41376037.step?uuid=0a68ec6aea114654b8f8ea7cc2410df5",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0.000050000000000105516, y: -0.000012700000070253736, z: 0 },
      }}
      {...props}
    />
  )
}