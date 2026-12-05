import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["pin1"],
  pin2: ["pin2"],
  pin3: ["pin3"],
  pin4: ["pin4"]
} as const

export const SM02B_SRSS_TB_LF__SN_ = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      supplierPartNumbers={{
  "jlcpcb": [
    "C160402"
  ]
}}
      manufacturerPartNumber="SM02B-SRSS-TB(LF)(SN)"
      footprint="fpc2_p1mm_pw0.6mm_pl1.55mm_mpx3.6mm_mpy3.88mm_mpw1.2mm_mpl1.8mm"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C160402.obj?uuid=b15083895b61401296a20b79cbc50a55",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C160402.step?uuid=b15083895b61401296a20b79cbc50a55",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0.4999999999997726, y: 3.1, z: -0.01 },
      }}
      {...props}
    />
  )
}