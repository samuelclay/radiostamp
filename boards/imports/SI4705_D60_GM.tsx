import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["NC1"],
  pin2: ["FMI"],
  pin3: ["RFGND"],
  pin4: ["LPI"],
  pin5: ["N_RST"],
  pin6: ["N_SEN"],
  pin7: ["SCLK"],
  pin8: ["SDIO"],
  pin9: ["RCLK"],
  pin10: ["VD"],
  pin11: ["VA"],
  pin12: ["GND1"],
  pin13: ["ROUT","_DOUT_"],
  pin14: ["LOUT","_DFS_"],
  pin15: ["DOUT"],
  pin16: ["DFS"],
  pin17: ["GPO3","_DCLK_"],
  pin18: ["GPO2","_INT__"],
  pin19: ["GPO1"],
  pin20: ["NC2"],
  pin21: ["GND2"]
} as const

const pinAttributes = {
  pin1: {doNotConnect: true},
  pin12: {requiresGround: true},
  pin20: {doNotConnect: true},
  pin21: {requiresGround: true}
} as const

export const SI4705_D60_GM = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C1526114"
  ]
}}
      manufacturerPartNumber="SI4705-D60-GM"
      footprint={<footprint>
        <smtpad portHints={["pin1"]} pcbX="-1.274953mm" pcbY="1.265047mm" width="0.3999992mm" height="0.3199892mm" shape="rect" />
<smtpad portHints={["pin2"]} pcbX="-1.399921mm" pcbY="0.749935mm" width="0.5999988mm" height="0.2500122mm" shape="rect" />
<smtpad portHints={["pin3"]} pcbX="-1.399921mm" pcbY="0.250063mm" width="0.5999988mm" height="0.2500122mm" shape="rect" />
<smtpad portHints={["pin4"]} pcbX="-1.399921mm" pcbY="-0.250063mm" width="0.5999988mm" height="0.2500122mm" shape="rect" />
<smtpad portHints={["pin5"]} pcbX="-1.399921mm" pcbY="-0.750189mm" width="0.5999988mm" height="0.2500122mm" shape="rect" />
<smtpad portHints={["pin6"]} pcbX="-1.274953mm" pcbY="-1.265047mm" width="0.3999992mm" height="0.3199892mm" shape="rect" />
<smtpad portHints={["pin7"]} pcbX="-0.749935mm" pcbY="-1.399921mm" width="0.2500122mm" height="0.5999988mm" shape="rect" />
<smtpad portHints={["pin8"]} pcbX="-0.250063mm" pcbY="-1.399921mm" width="0.2500122mm" height="0.5999988mm" shape="rect" />
<smtpad portHints={["pin9"]} pcbX="0.250063mm" pcbY="-1.399921mm" width="0.2500122mm" height="0.5999988mm" shape="rect" />
<smtpad portHints={["pin10"]} pcbX="0.749935mm" pcbY="-1.399921mm" width="0.2500122mm" height="0.5999988mm" shape="rect" />
<smtpad portHints={["pin11"]} pcbX="1.274953mm" pcbY="-1.265047mm" width="0.3999992mm" height="0.3199892mm" shape="rect" />
<smtpad portHints={["pin12"]} pcbX="1.399921mm" pcbY="-0.750189mm" width="0.5999988mm" height="0.2500122mm" shape="rect" />
<smtpad portHints={["pin13"]} pcbX="1.399921mm" pcbY="-0.250063mm" width="0.5999988mm" height="0.2500122mm" shape="rect" />
<smtpad portHints={["pin14"]} pcbX="1.399921mm" pcbY="0.250063mm" width="0.5999988mm" height="0.2500122mm" shape="rect" />
<smtpad portHints={["pin15"]} pcbX="1.399921mm" pcbY="0.749935mm" width="0.5999988mm" height="0.2500122mm" shape="rect" />
<smtpad portHints={["pin16"]} pcbX="1.274953mm" pcbY="1.265047mm" width="0.3999992mm" height="0.3199892mm" shape="rect" />
<smtpad portHints={["pin17"]} pcbX="0.749935mm" pcbY="1.399921mm" width="0.2500122mm" height="0.5999988mm" shape="rect" />
<smtpad portHints={["pin18"]} pcbX="0.250063mm" pcbY="1.399921mm" width="0.2500122mm" height="0.5999988mm" shape="rect" />
<smtpad portHints={["pin19"]} pcbX="-0.250063mm" pcbY="1.399921mm" width="0.2500122mm" height="0.5999988mm" shape="rect" />
<smtpad portHints={["pin20"]} pcbX="-0.749935mm" pcbY="1.399921mm" width="0.2500122mm" height="0.5999988mm" shape="rect" />
<smtpad portHints={["pin21"]} pcbX="-0.000127mm" pcbY="-0.000127mm" width="1.6999966mm" height="1.6999966mm" shape="rect" />
<silkscreenpath route={[{"x":1.7499583999999686,"y":1.7499329999999418},{"x":1.7499583999999686,"y":1.1005565999998908}]} />
<silkscreenpath route={[{"x":1.7499583999999686,"y":-1.1006835999999112},{"x":1.7499583999999686,"y":-1.7500600000000759},{"x":1.1005057999999508,"y":-1.7500600000000759}]} />
<silkscreenpath route={[{"x":-1.1006582000001117,"y":-1.7500600000000759},{"x":-1.7501108000001295,"y":-1.7500600000000759},{"x":-1.7501108000001295,"y":-1.1006835999999112}]} />
<silkscreenpath route={[{"x":-1.7501108000001295,"y":1.1005565999998908},{"x":-1.7501108000001295,"y":1.7163796000000957}]} />
<silkscreenpath route={[{"x":1.7499583999999686,"y":1.7499329999999418},{"x":1.1005057999999508,"y":1.7499329999999418}]} />
<silkscreenpath route={[{"x":-1.1006582000001117,"y":1.7499329999999418},{"x":-1.7501108000001295,"y":1.7499329999999418}]} />
<silkscreencircle pcbX="-2.140077mm" pcbY="1.300099mm" radius="0.100076mm" />
<silkscreentext text="{NAME}" pcbX="-0.245237mm" pcbY="2.754251mm" anchorAlignment="center" fontSize="1mm" />
<courtyardoutline outline={[{"x":-1.94992040000011,"y":1.94992040000011},{"x":1.94992040000011,"y":1.94992040000011},{"x":1.94992040000011,"y":-1.94992040000011},{"x":-1.94992040000011,"y":-1.94992040000011},{"x":-1.94992040000011,"y":1.94992040000011}]} />
      </footprint>}
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C1526114.obj?uuid=87f8cae121494733b315a942779c90cd",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C1526114.step?uuid=87f8cae121494733b315a942779c90cd",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0, y: 0, z: -0.02 },
      }}
      {...props}
    />
  )
}