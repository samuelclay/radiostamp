import type { InductorProps } from "@tscircuit/props"

export const LQM2HPN3R3MGCL = (props: Omit<InductorProps, "inductance">) => {
  return (
    <inductor
      inductance="3.3uH"
      supplierPartNumbers={{
  "jlcpcb": [
    "C703744"
  ]
}}
      manufacturerPartNumber="LQM2HPN3R3MGCL"
      footprint="smdpads2_p2.335mm_pw1.635mm_ph2.16mm_cyw4.47mm_cyh2.66mm"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C703744.obj?uuid=8f47eb01ab4b4bacaa4f20f2f35bc0ed",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C703744.step?uuid=8f47eb01ab4b4bacaa4f20f2f35bc0ed",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0.000012700000070253736, y: 0, z: 0 },
      }}
      {...props}
    />
  )
}