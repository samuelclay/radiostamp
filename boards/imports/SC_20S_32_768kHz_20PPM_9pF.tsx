import type { CrystalProps } from "@tscircuit/props"

type ImportedCrystalProps = Omit<CrystalProps, "frequency" | "pinVariant">

export const SC_20S_32_768kHz_20PPM_9pF = (props: ImportedCrystalProps) => {
  const { name = "X1", loadCapacitance, ...restProps } = props

  return (
    <crystal
      name={name}
      frequency="32.768kHz"
      loadCapacitance={loadCapacitance}
      pinVariant="two_pin"
      supplierPartNumbers={{
  "jlcpcb": [
    "C97603"
  ]
}}
      manufacturerPartNumber="SC-20S,32.768kHz,20PPM,9pF"
      footprint="smdpads2_p1.5mm_pw0.7mm_ph1.3mm_cyw2.7mm_cyh1.8mm"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C97603.obj?uuid=4a2537afc7204e9ea226ba14c519b173",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C97603.step?uuid=4a2537afc7204e9ea226ba14c519b173",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0.000012699999842880061, y: 0, z: 0 },
      }}
      {...restProps}
    />
  )
}