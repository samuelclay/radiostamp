import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["P1_00","XL1"],
  pin2: ["P1_01","XL2"],
  pin3: ["P1_02","NFC1"],
  pin4: ["P1_03","NFC2"],
  pin5: ["P1_04","AIN0","TAMPC7"],
  pin6: ["P1_05","AIN1","TAMPC6"],
  pin7: ["P1_06","AIN2","TAMPC5"],
  pin8: ["P1_07","AIN3","TAMPC4"],
  pin9: ["P1_08","CLK16M","TAMPC3"],
  pin10: ["VDD5"],
  pin11: ["P2_00","SPI_DCX2"],
  pin12: ["P2_01","SPI_SCK2"],
  pin13: ["P2_02","SPI_SDI1","SDO1"],
  pin14: ["P2_03"],
  pin15: ["P2_04","SPI_SDI2","SDO2"],
  pin16: ["P2_05","SPI_CS"],
  pin17: ["P2_06","TRACECLK","SPI_SCK1"],
  pin18: ["P2_07","TRACEDATA_0_","SWO","SPI_DCX1"],
  pin19: ["P2_08","TRACEDATA_1_","SPI_SDI3","SDO3"],
  pin20: ["P2_09","TRACEDATA_2_","SPI_SDI4","SDO4"],
  pin21: ["P2_10","TRACEDATA_3_","SPIM_CS"],
  pin22: ["VDD1"],
  pin23: ["P0_00"],
  pin24: ["P0_01"],
  pin25: ["SWDIO"],
  pin26: ["SWDCLK"],
  pin27: ["P0_02"],
  pin28: ["P0_03","GRTC_PWMOUT"],
  pin29: ["P0_04","GRTC_CLKOUT32K"],
  pin30: ["nRESET"],
  pin31: ["ANT"],
  pin32: ["VSS_PA"],
  pin33: ["DECRF"],
  pin34: ["XC1"],
  pin35: ["XC2"],
  pin36: ["VDD4"],
  pin37: ["P1_09","TAMPC1"],
  pin38: ["P1_10","TAMPC2"],
  pin39: ["P1_11","AIN4"],
  pin40: ["P1_12","AIN5"],
  pin41: ["P1_13","AIN6"],
  pin42: ["P1_14","AIN7"],
  pin43: ["DECA"],
  pin44: ["VSS"],
  pin45: ["DECD"],
  pin46: ["DCC"],
  pin47: ["VDD2"],
  pin48: ["VDD3"],
  pin49: ["EP"]
} as const

const pinAttributes = {
  pin44: {requiresGround: true, requiresVoltage: 0, mustBeConnected: true},
  pin49: {requiresGround: true, requiresVoltage: 0, mustBeConnected: true},
  pin13: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["spi_mosi","uart_tx"], canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin14: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin15: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["spi_miso"], canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin16: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["spi_cs"], canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin17: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["spi_sck"], canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin18: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["uart_rx"], canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin19: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["spi_mosi","uart_tx"], canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin20: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["spi_miso"], canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin21: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["spi_cs"], canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin22: {requiresPower: true, mustBeConnected: true, shouldHaveDecouplingCapacitor: true},
  pin23: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin24: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin37: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin38: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin39: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin40: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin41: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin42: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin43: {shouldHaveDecouplingCapacitor: true},
  pin45: {shouldHaveDecouplingCapacitor: true},
  pin46: {isOutput: true},
  pin47: {requiresPower: true, mustBeConnected: true, shouldHaveDecouplingCapacitor: true},
  pin48: {requiresPower: true, mustBeConnected: true, shouldHaveDecouplingCapacitor: true},
  pin36: {requiresPower: true, mustBeConnected: true, shouldHaveDecouplingCapacitor: true},
  pin35: {isInput: true},
  pin34: {isInput: true},
  pin33: {shouldHaveDecouplingCapacitor: true},
  pin32: {requiresGround: true, requiresVoltage: 0, mustBeConnected: true},
  pin31: {isInput: true, isOutput: true, isBidirectional: true},
  pin30: {isInput: true, canUseInternalPullup: true},
  pin29: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin28: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin27: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin26: {isInput: true, canUseInternalPulldown: true},
  pin25: {isInput: true, isOutput: true, isBidirectional: true, canUseInternalPullup: true},
  pin12: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["spi_sck"], canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin11: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, capabilities: ["uart_rx"], canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin10: {requiresPower: true, mustBeConnected: true, shouldHaveDecouplingCapacitor: true},
  pin9: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin8: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin7: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin6: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin5: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin4: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin3: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin2: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true},
  pin1: {isInput: true, isOutput: true, isBidirectional: true, canUseTriState: true, canUseInternalPullup: true, canUseInternalPulldown: true, canUseOpenDrain: true, canUsePushPull: true, isGpio: true}
} satisfies NonNullable<ChipProps["pinAttributes"]>

const footprinterPinLabels = {
  ...pinLabels,
  "pin49": [...pinLabels["pin49"], "thermalpad"],
} as const

export const NRF54L15_QFAA_R = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={footprinterPinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C42458750"
  ]
}}
      manufacturerPartNumber="NRF54L15-QFAA-R"
      footprint="qfn48_thermalpad4.6mmx4.6mm_pillpads_thermalpadcenteroffsetx5um_p0.4mm_h7.27mm_pw0.2mm_pl1mm"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C42458750.obj?uuid=16d1bfd22bb6476aaec2f38008e32c5f",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C42458750.step?uuid=16d1bfd22bb6476aaec2f38008e32c5f",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0, y: 0, z: 0 },
      }}
      {...props}
    />
  )
}