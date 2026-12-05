import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["G"],
  pin2: ["S"],
  pin3: ["D"]
} as const

const pinAttributes = {
  pin1: {isInput: true},
  pin2: {isPassive: true},
  pin3: {isPassive: true}
} satisfies NonNullable<ChipProps["pinAttributes"]>

export const SI2301CDS_T1_GE3 = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      pinAttributes={pinAttributes}
      symbol={
        <symbol>
          <schematicpath points={[{"x":0.1,"y":0},{"x":-0.02,"y":0.04},{"x":-0.02,"y":-0.04},{"x":0.1,"y":0}]} strokeColor="#880000" isFilled fillColor="#FEFEFE" />
          <schematicpath points={[{"x":0.3,"y":-0.04},{"x":0.36,"y":0.06},{"x":0.24,"y":0.06},{"x":0.3,"y":-0.04}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.1,"y":-0.2},{"x":0.3,"y":-0.2},{"x":0.3,"y":-0.04}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.1,"y":0.14},{"x":0.1,"y":0.2},{"x":0.3,"y":0.2},{"x":0.3,"y":0.06}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.1,"y":0.14},{"x":-0.1,"y":0.14}]} strokeColor="#880000" />
          <schematicpath points={[{"x":-0.1,"y":0},{"x":0.1,"y":0},{"x":0.1,"y":-0.2}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.1,"y":-0.14},{"x":-0.1,"y":-0.14}]} strokeColor="#880000" />
          <schematicpath points={[{"x":-0.14,"y":0.18},{"x":-0.14,"y":-0.18}]} strokeColor="#880000" />
          <schematicpath points={[{"x":-0.1,"y":0.1},{"x":-0.1,"y":0.18}]} strokeColor="#880000" />
          <schematicpath points={[{"x":-0.1,"y":-0.04},{"x":-0.1,"y":0.04}]} strokeColor="#880000" />
          <schematicpath points={[{"x":-0.1,"y":-0.18},{"x":-0.1,"y":-0.1}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.36,"y":-0.04},{"x":0.34,"y":-0.04},{"x":0.26,"y":-0.04},{"x":0.24,"y":-0.04}]} strokeColor="#880000" />
          <port name="pin3" pinNumber={3} aliases={["D"]} direction="up" schX={0.1} schY={0.4} schStemLength={0.2} />
          <port name="pin1" pinNumber={1} aliases={["G"]} direction="left" schX={-0.3} schY={0} schStemLength={0.16} />
          <port name="pin2" pinNumber={2} aliases={["S"]} direction="down" schX={0.1} schY={-0.4} schStemLength={0.2} />
          <schematictext schX={0.01} schY={0.64} text="{NAME}" fontSize={0.2} anchor="bottom_center" />
        </symbol>
      }
      supplierPartNumbers={{
  "jlcpcb": [
    "C10487"
  ]
}}
      manufacturerPartNumber="SI2301CDS-T1-GE3"
      footprint="sot23w_p1.1mm_pw0.53mm_pl1.04mm_pin1location(rightside,bottom)"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C10487.obj?uuid=cefd4596db214da394d9632b2b88f8f2",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C10487.step?uuid=cefd4596db214da394d9632b2b88f8f2",
        pcbRotationOffset: 90,
        modelOriginPosition: { x: -0.000012700000070253736, y: 0, z: 0 },
      }}
      {...props}
    />
  )
}