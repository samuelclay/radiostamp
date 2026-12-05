import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["pin1"]
} as const

export const BWCD_L5_0W2_0H2_5 = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      symbol={
        <symbol>
          <schematicrect schX={0} schY={0} width={0.4} height={0.4} strokeWidth={0.02} color="#880000" />
          <schematiccircle center={{ x: 0, y: 0 }} radius={0.115} strokeWidth={0.02} color="#880000" isFilled fillColor="#880000" />
          <port name="pin1" pinNumber={1} aliases={["1"]} direction="left" schX={-0.4} schY={0} schStemLength={0.2} />
          <schematictext schX={-0.115} schY={0.406} text="{NAME}" fontSize={0.2} anchor="bottom_center" />
        </symbol>
      }
      supplierPartNumbers={{
  "jlcpcb": [
    "C2826549"
  ]
}}
      manufacturerPartNumber="BWCD-L5.0W2.0H2.5"
      footprint={<footprint>
        <smtpad portHints={["pin1"]} pcbX="0mm" pcbY="0mm" radius="1.1499977mm" shape="circle" />
<silkscreencircle pcbX="0mm" pcbY="0mm" radius="1.448054mm" />
<silkscreentext text="{NAME}" pcbX="0mm" pcbY="2.4478mm" anchorAlignment="center" fontSize="1mm" />
<courtyardoutline outline={[{"x":-1.3999976999999717,"y":1.3999976999999717},{"x":1.3999976999999717,"y":1.3999976999999717},{"x":1.3999976999999717,"y":-1.3999976999999717},{"x":-1.3999976999999717,"y":-1.3999976999999717},{"x":-1.3999976999999717,"y":1.3999976999999717}]} />
      </footprint>}
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C2826549.obj?uuid=9cf0ee40749c486189cbcfa93967d3b0",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C2826549.step?uuid=9cf0ee40749c486189cbcfa93967d3b0",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0, y: 0, z: 0 },
      }}
      {...props}
    />
  )
}