import UIKit
import Capacitor

// Екран не гасне, доки йде таймер практики (у WKWebView до iOS 18.4 немає Screen Wake Lock)
@objc(ResonanceScreenPlugin)
class ResonanceScreenPlugin: CAPPlugin, CAPBridgedPlugin {
    let identifier = "ResonanceScreenPlugin"
    let jsName = "ResonanceScreen"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "keepAwake", returnType: CAPPluginReturnPromise)
    ]

    @objc func keepAwake(_ call: CAPPluginCall) {
        let on = call.getBool("on") ?? false
        DispatchQueue.main.async {
            UIApplication.shared.isIdleTimerDisabled = on
            call.resolve()
        }
    }
}

class AppViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(ResonanceScreenPlugin())
    }
}
