import type { InductorProps } from "@tscircuit/props"

export const DFE201610E_2R2M_P2 = (props: Omit<InductorProps, "inductance">) => {
  return (
    <inductor
      inductance="2.2uH"
      supplierPartNumbers={{
  "jlcpcb": [
    "C337891"
  ]
}}
      manufacturerPartNumber="DFE201610E-2R2M=P2"
      footprint="smdpads2_p2mm_pw1.2mm_ph1.8mm_cyw3.7mm_cyh2.3mm"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C337891.obj?uuid=969fb22dc7094eac9379f530d4c94913",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C337891.step?uuid=969fb22dc7094eac9379f530d4c94913",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0, y: 0, z: -0.475 },
      }}
      {...props}
    />
  )
}