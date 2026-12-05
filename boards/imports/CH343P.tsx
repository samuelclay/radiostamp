import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["VIO"],
  pin2: ["GND"],
  pin3: ["VDD5"],
  pin4: ["TXD"],
  pin5: ["RXD"],
  pin6: ["V3"],
  pin7: ["UD_POS"],
  pin8: ["UD_NEG"],
  pin9: ["VBUS"],
  pin10: ["N_ACT"],
  pin11: ["DCD"],
  pin12: ["DTRTNOW"],
  pin13: ["RTS"],
  pin14: ["DSR"],
  pin15: ["CTS"],
  pin16: ["RI"],
  pin17: ["EP"]
} as const

const pinAttributes = {
  pin2: {requiresGround: true},
  pin9: {requiresPower: true}
} as const

const footprinterPinLabels = {
  ...pinLabels,
  "pin17": [...pinLabels["pin17"], "thermalpad"],
} as const

export const CH343P = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={footprinterPinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C2846043"
  ]
}}
      manufacturerPartNumber="CH343P"
      footprint="qfn16_thermalpad1.7mmx1.7mm_h3.85mm_pl0.75mm_pin1location(bottomside,left)"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C2846043.obj?uuid=b5ebee96879a47e9a7bdfe0867319312",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C2846043.step?uuid=b5ebee96879a47e9a7bdfe0867319312",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0, y: 0, z: -0.01 },
      }}
      {...props}
    />
  )
}