import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["VOUTB"],
  pin2: ["VOUTBSET1"],
  pin3: ["VOUTBSET2"],
  pin4: ["NC1"],
  pin5: ["ISET"],
  pin6: ["SHPACT"],
  pin7: ["MODE"],
  pin8: ["CHG"],
  pin9: ["VTERMSET"],
  pin10: ["ERR"],
  pin11: ["SHPHLD"],
  pin12: ["ICHG"],
  pin13: ["NC2"],
  pin14: ["NTC"],
  pin15: ["VBAT"],
  pin16: ["VSYS"],
  pin17: ["VBUS"],
  pin18: ["NC3"],
  pin19: ["D_NEG"],
  pin20: ["D_POS"],
  pin21: ["DEC"],
  pin22: ["SW"],
  pin23: ["PVSS"],
  pin24: ["NC4"],
  pin25: ["EP"]
} as const

const pinAttributes = {
  pin4: {requiresGround: true, requiresVoltage: 0, mustBeConnected: true},
  pin13: {doNotConnect: true},
  pin17: {requiresPower: true, mustBeConnected: true, shouldHaveDecouplingCapacitor: true},
  pin18: {doNotConnect: true},
  pin24: {doNotConnect: true},
  pin1: {isOutput: true, providesPower: true, shouldHaveDecouplingCapacitor: true},
  pin2: {isInput: true},
  pin3: {isInput: true},
  pin5: {isInput: true},
  pin6: {isInput: true, canUseInternalPulldown: true},
  pin7: {isInput: true},
  pin8: {isOutput: true, canUseOpenDrain: true},
  pin9: {isInput: true},
  pin10: {isOutput: true, canUseOpenDrain: true},
  pin11: {isInput: true, canUseInternalPullup: true},
  pin12: {isInput: true},
  pin14: {isInput: true},
  pin15: {isInput: true, isOutput: true, isBidirectional: true, shouldHaveDecouplingCapacitor: true},
  pin16: {isOutput: true, providesPower: true, shouldHaveDecouplingCapacitor: true},
  pin19: {isInput: true},
  pin20: {isInput: true},
  pin21: {shouldHaveDecouplingCapacitor: true},
  pin22: {isOutput: true},
  pin23: {requiresGround: true, requiresVoltage: 0, mustBeConnected: true},
  pin25: {requiresGround: true, requiresVoltage: 0, mustBeConnected: true}
} satisfies NonNullable<ChipProps["pinAttributes"]>

const footprinterPinLabels = {
  ...pinLabels,
  "pin25": [...pinLabels["pin25"], "thermalpad"],
} as const

export const NPM1100_QDAA_R = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={footprinterPinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C5816773"
  ]
}}
      manufacturerPartNumber="NPM1100-QDAA-R"
      footprint="qfn24_thermalpad2.7mmx2.7mm_h4.65mm_pw0.28mm_pl0.63mm"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C5816773.obj?uuid=c257e46ac27a4c7bbfb959941bf66bd1",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C5816773.step?uuid=c257e46ac27a4c7bbfb959941bf66bd1",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0, y: 0.000012699999842880061, z: 0 },
      }}
      {...props}
    />
  )
}