import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["RF2"],
  pin2: ["GND"],
  pin3: ["RF1"],
  pin4: ["VDD"],
  pin5: ["RFIN"],
  pin6: ["CTRL"]
} as const

const pinAttributes = {
  pin2: {requiresGround: true},
  pin4: {requiresPower: true}
} as const

export const BGS12SN6E6327XTSA1 = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C114953"
  ]
}}
      manufacturerPartNumber="BGS12SN6E6327XTSA1"
      footprint={<footprint>
        <smtpad portHints={["pin6"]} pcbX="-0.40005mm" pcbY="0.200025mm" width="0.1999996mm" height="0.1999996mm" shape="rect" />
<smtpad portHints={["pin5"]} pcbX="0mm" pcbY="0.200025mm" width="0.1999996mm" height="0.1999996mm" shape="rect" />
<smtpad portHints={["pin4"]} pcbX="0.40005mm" pcbY="0.200025mm" width="0.1999996mm" height="0.1999996mm" shape="rect" />
<smtpad portHints={["pin3"]} pcbX="0.40005mm" pcbY="-0.200025mm" width="0.1999996mm" height="0.1999996mm" shape="rect" />
<smtpad portHints={["pin2"]} pcbX="0mm" pcbY="-0.200025mm" width="0.1999996mm" height="0.1999996mm" shape="rect" />
<smtpad portHints={["pin1"]} pcbX="-0.40005mm" pcbY="-0.200025mm" width="0.1999996mm" height="0.1999996mm" shape="rect" />
<silkscreenpath route={[{"x":-0.6291580000001886,"y":-0.4103370000000268},{"x":-0.6199886000000561,"y":0.4100068000000192}]} />
<silkscreenpath route={[{"x":-0.6199886000000561,"y":0.4100068000000192},{"x":0.6097523999999339,"y":0.41003219999993235}]} />
<silkscreenpath route={[{"x":0.6100063999998611,"y":0.39999920000002476},{"x":0.6103619999998955,"y":-0.4103370000000268},{"x":-0.6299962000001642,"y":-0.4100068000000192}]} />
<silkscreenpath route={[{"x":-0.770001000000093,"y":-0.47000160000015967},{"x":-0.770001000000093,"y":-0.5500116000000617},{"x":-0.32938720000004196,"y":-0.5500116000000617}]} />
<silkscreenpath route={[{"x":-0.770001000000093,"y":-0.08999219999986963},{"x":-0.770001000000093,"y":-0.47000160000015967}]} />
<silkscreencircle pcbX="-0.54991mm" pcbY="-0.790067mm" radius="0.085344mm" />
<silkscreentext text="{NAME}" pcbX="-0.075438mm" pcbY="1.412623mm" anchorAlignment="center" fontSize="1mm" />
<courtyardoutline outline={[{"x":-0.8000369999999748,"y":0.5999612000000525},{"x":0.7999607999998943,"y":0.5999612000000525},{"x":0.7999607999998943,"y":-0.6000374000000193},{"x":-0.8000369999999748,"y":-0.6000374000000193},{"x":-0.8000369999999748,"y":0.5999612000000525}]} />
      </footprint>}
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C114953.obj?uuid=c703c7ebe3c341e1a49916b6033a4ef7",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C114953.step?uuid=c703c7ebe3c341e1a49916b6033a4ef7",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0.000038099999983387534, y: 0.000038099999983387534, z: 0 },
      }}
      {...props}
    />
  )
}