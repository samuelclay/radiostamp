import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["GND1"],
  pin2: ["FMIN"],
  pin3: ["GND2"],
  pin4: ["SCLK"],
  pin5: ["SDIO"],
  pin6: ["RCLK"],
  pin7: ["VDD"],
  pin8: ["GND3"],
  pin9: ["ROUT"],
  pin10: ["LOUT"]
} as const

const pinAttributes = {
  pin1: {requiresGround: true},
  pin3: {requiresGround: true},
  pin7: {requiresPower: true},
  pin8: {requiresGround: true}
} as const

export const RDA5807M = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C82537"
  ]
}}
      manufacturerPartNumber="RDA5807M"
      footprint="dfn10_pillpads_p0.5mm_w5.84mm_pw0.28mm_pl1.62mm_pin1location(leftside,bottom)"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C82537.obj?uuid=a8ab40c7a7c54773a59b712bf86c7131",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C82537.step?uuid=a8ab40c7a7c54773a59b712bf86c7131",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0, y: 0, z: 0 },
      }}
      {...props}
    />
  )
}