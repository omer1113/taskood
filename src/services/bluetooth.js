/**
 * Web Bluetooth service for smart ring / wearable.
 *
 * Attempts to connect via the standard BLE Heart Rate Profile (0x180D).
 * The FLEX SR007Z may need its proprietary service UUIDs if it doesn't
 * advertise the standard profile — use scanAllServices() to discover them.
 */

const HR_SERVICE         = 0x180D
const HR_CHARACTERISTIC  = 0x2A37
const STEPS_SERVICE      = 0x1814  // Running Speed & Cadence (standard proxy for steps)

export const bluetoothService = {
  device: null,
  server: null,

  get isSupported() {
    return 'bluetooth' in navigator
  },

  get isConnected() {
    return this.device?.gatt?.connected ?? false
  },

  // Connect and return { heartRate$ } — an async iterator / callback-based stream
  async connect(onHeartRate, onDisconnect) {
    if (!this.isSupported) throw new Error('Web Bluetooth not supported in this browser')

    this.device = await navigator.bluetooth.requestDevice({
      // Accept any device that advertises heart-rate service, or show all with filters:
      acceptAllDevices: false,
      filters: [
        { services: [HR_SERVICE] },
        // If SR007Z uses a custom name prefix:
        { namePrefix: 'FLEX' },
        { namePrefix: 'SR007' },
        { namePrefix: 'Smart Ring' },
      ],
      optionalServices: [HR_SERVICE, STEPS_SERVICE]
    }).catch(() => {
      // Fall back to accepting any device (user picks manually)
      return navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [HR_SERVICE, STEPS_SERVICE]
      })
    })

    this.device.addEventListener('gattserverdisconnected', () => {
      onDisconnect?.()
    })

    this.server = await this.device.gatt.connect()

    // Heart Rate
    try {
      const hrService = await this.server.getPrimaryService(HR_SERVICE)
      const hrChar    = await hrService.getCharacteristic(HR_CHARACTERISTIC)
      await hrChar.startNotifications()
      hrChar.addEventListener('characteristicvaluechanged', (event) => {
        const value = event.target.value
        const flags = value.getUint8(0)
        // Bit 0: 0 = HR is Uint8, 1 = HR is Uint16
        const bpm = flags & 0x1 ? value.getUint16(1, true) : value.getUint8(1)
        onHeartRate?.(bpm)
      })
    } catch {
      console.warn('Heart Rate service not available on this device')
    }

    return {
      name: this.device.name ?? 'Unknown Device',
      id:   this.device.id,
    }
  },

  disconnect() {
    if (this.device?.gatt?.connected) {
      this.device.gatt.disconnect()
    }
    this.device = null
    this.server = null
  },

  // Scan all services — useful for reverse-engineering the SR007Z protocol
  async scanAllServices() {
    if (!this.server) throw new Error('Not connected')
    const services = await this.server.getPrimaryServices()
    return services.map(s => ({ uuid: s.uuid }))
  }
}
