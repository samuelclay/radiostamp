import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["OTPVDD"],
  pin2: ["N_C_1"],
  pin3: ["N_C_2"],
  pin4: ["N_C_3"],
  pin5: ["N_C_4"],
  pin6: ["N_C_5"],
  pin7: ["N_C_6"],
  pin8: ["VSS1"],
  pin9: ["TXRF_0_"],
  pin10: ["PAVDD_0_"],
  pin11: ["SXLDO"],
  pin12: ["PALDO"],
  pin13: ["VBAT"],
  pin14: ["RFVDD"],
  pin15: ["RFBUCKVDD"],
  pin16: ["XOLDO"],
  pin17: ["XOP"],
  pin18: ["XON"],
  pin19: ["AFELDO"],
  pin20: ["AFEVBAT"],
  pin21: ["N_C_7"],
  pin22: ["N_C_8"],
  pin23: ["N_C_9"],
  pin24: ["N_C_10"],
  pin25: ["BUCKVBAT"],
  pin26: ["BUCKOUT"],
  pin27: ["BUCKVSS1"],
  pin28: ["BUCKVSS2"],
  pin29: ["BUCKVMID"],
  pin30: ["BUCKEN"],
  pin31: ["BUCKVBATS"],
  pin32: ["PWRBUCKVDD"],
  pin33: ["DIGVDD"],
  pin34: ["PWRIOVDD"],
  pin35: ["QSPI_CLK","SPI_CLK"],
  pin36: ["QSPI_SS","SPI_SS"],
  pin37: ["QSPI_DATA0","SPI_MOSI"],
  pin38: ["QSPI_DATA1","SPI_MISO"],
  pin39: ["QSPI_DATA2"],
  pin40: ["QSPI_DATA3"],
  pin41: ["COEX_STATUS0"],
  pin42: ["COEX_REQ"],
  pin43: ["COEX_GRANT"],
  pin44: ["SW_CTRL0"],
  pin45: ["SW_CTRL1"],
  pin46: ["HOST_IRQ"],
  pin47: ["VSS2"],
  pin48: ["IOVDD"],
  pin49: ["VSS3"]
} as const

const pinAttributes = {
  pin8: {requiresGround: true},
  pin47: {requiresGround: true},
  pin49: {requiresGround: true}
} as const

const footprinterPinLabels = {
  ...pinLabels,
  "pin49": [...pinLabels["pin49"], "thermalpad"],
} as const

export const NRF7001_QFAA_R7 = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={footprinterPinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C20010662"
  ]
}}
      manufacturerPartNumber="NRF7001-QFAA-R7"
      footprint="qfn48_thermalpad4.6mmx4.6mm_p0.4mm_h6.92mm_pw0.2mm_pl0.76mm_pin1location(bottomside,left)"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C20010662.obj?uuid=d0fbea2586a94bf4a0c0b2823af3d10c",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C20010662.step?uuid=d0fbea2586a94bf4a0c0b2823af3d10c",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0.000025399999969977216, y: -0.00012700000002041634, z: -0.05 },
      }}
      {...props}
    />
  )
}