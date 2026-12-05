import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["SCL","SPC"],
  pin2: ["CS"],
  pin3: ["SDO2","SA0"],
  pin4: ["SDA","SDI","SDO1"],
  pin5: ["NC"],
  pin6: ["GND2"],
  pin7: ["RES"],
  pin8: ["GND1"],
  pin9: ["VDD"],
  pin10: ["VDDIO"],
  pin11: ["INT2"],
  pin12: ["INT1"]
} as const

const pinAttributes = {
  pin5: {isPassive: true},
  pin6: {requiresGround: true, mustBeConnected: true},
  pin8: {requiresGround: true, mustBeConnected: true},
  pin9: {requiresPower: true, mustBeConnected: true, shouldHaveDecouplingCapacitor: true},
  pin12: {isOutput: true},
  pin11: {isInput: true, isOutput: true, isBidirectional: true},
  pin10: {requiresPower: true, mustBeConnected: true, shouldHaveDecouplingCapacitor: true},
  pin7: {requiresGround: true, mustBeConnected: true},
  pin4: {isInput: true, isOutput: true, isBidirectional: true, capabilities: ["i2c_sda","spi_mosi"]},
  pin3: {isInput: true, isOutput: true, isBidirectional: true, capabilities: ["spi_miso"], canUseInternalPullup: true},
  pin2: {isInput: true, capabilities: ["spi_cs"], canUseInternalPullup: true},
  pin1: {isInput: true, capabilities: ["i2c_scl","spi_sck"]}
} satisfies NonNullable<ChipProps["pinAttributes"]>

export const LIS2DW12TR = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C189624"
  ]
}}
      manufacturerPartNumber="LIS2DW12TR"
      footprint={<footprint>
        <smtpad portHints={["pin12"]} pcbX="-0.87503mm" pcbY="-0.249936mm" width="0.499999mm" height="0.2800096mm" shape="rect" />
<smtpad portHints={["pin11"]} pcbX="-0.87503mm" pcbY="0.249936mm" width="0.499999mm" height="0.2800096mm" shape="rect" />
<smtpad portHints={["pin10"]} pcbX="-0.750062mm" pcbY="0.87503mm" width="0.2800096mm" height="0.499999mm" shape="rect" />
<smtpad portHints={["pin9"]} pcbX="-0.249936mm" pcbY="0.87503mm" width="0.2800096mm" height="0.499999mm" shape="rect" />
<smtpad portHints={["pin8"]} pcbX="0.249936mm" pcbY="0.87503mm" width="0.2800096mm" height="0.499999mm" shape="rect" />
<smtpad portHints={["pin7"]} pcbX="0.750062mm" pcbY="0.87503mm" width="0.2800096mm" height="0.499999mm" shape="rect" />
<smtpad portHints={["pin6"]} pcbX="0.87503mm" pcbY="0.249936mm" width="0.499999mm" height="0.2800096mm" shape="rect" />
<smtpad portHints={["pin5"]} pcbX="0.87503mm" pcbY="-0.249936mm" width="0.499999mm" height="0.2800096mm" shape="rect" />
<smtpad portHints={["pin4"]} pcbX="0.750062mm" pcbY="-0.87503mm" width="0.2800096mm" height="0.499999mm" shape="rect" />
<smtpad portHints={["pin3"]} pcbX="0.249936mm" pcbY="-0.87503mm" width="0.2800096mm" height="0.499999mm" shape="rect" />
<smtpad portHints={["pin2"]} pcbX="-0.249936mm" pcbY="-0.87503mm" width="0.2800096mm" height="0.499999mm" shape="rect" />
<smtpad portHints={["pin1"]} pcbX="-0.750062mm" pcbY="-0.87503mm" width="0.2800096mm" height="0.499999mm" shape="rect" />
<silkscreenpath route={[{"x":-1.2699999999999818,"y":-0.5080000000000382},{"x":-1.2699999999999818,"y":-1.1429999999999154},{"x":-1.0441178000000946,"y":-1.1429999999999154}]} />
<silkscreenpath route={[{"x":-1.0160000000000764,"y":1.143000000000029},{"x":-1.2699999999999818,"y":1.143000000000029},{"x":-1.2699999999999818,"y":0.5080000000000382}]} />
<silkscreenpath route={[{"x":1.2699999999999818,"y":-0.5080000000000382},{"x":1.2699999999999818,"y":-1.1429999999999154},{"x":1.0160000000000764,"y":-1.1429999999999154}]} />
<silkscreenpath route={[{"x":1.0160000000000764,"y":1.143000000000029},{"x":1.2699999999999818,"y":1.143000000000029},{"x":1.2699999999999818,"y":0.5080000000000382}]} />
<silkscreencircle pcbX="-0.750062mm" pcbY="-1.457452mm" radius="0.07493mm" />
<silkscreentext text="{NAME}" pcbX="-0.004064mm" pcbY="2.132332mm" anchorAlignment="center" fontSize="1mm" />
<courtyardoutline outline={[{"x":-1.3750294999999824,"y":1.3750294999999824},{"x":1.3750294999999824,"y":1.3750294999999824},{"x":1.3750294999999824,"y":-1.3750294999998687},{"x":-1.3750294999999824,"y":-1.3750294999998687},{"x":-1.3750294999999824,"y":1.3750294999999824}]} />
      </footprint>}
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C189624.obj?uuid=83ec6157b4954879af30009d604f164f",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C189624.step?uuid=83ec6157b4954879af30009d604f164f",
        pcbRotationOffset: 90,
        modelOriginPosition: { x: 0, y: 0, z: 0 },
      }}
      {...props}
    />
  )
}