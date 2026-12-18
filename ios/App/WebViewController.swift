import UIKit
import WebKit

/// Usta Defteri uygulama kabuğu: ustadefteri.net/giris ekranını tam ekran gösterir.
/// Dış bağlantılar (WhatsApp, telefon, harita) ilgili uygulamada açılır.
final class WebViewController: UIViewController, WKNavigationDelegate, WKUIDelegate, UIScrollViewDelegate {
    private let home = URL(string: "https://ustadefteri.net/giris/?app=ios")!
    private let appHost = "ustadefteri.net"
    private var web: WKWebView!
    private let pay = Pay()
    private let offline = UIStackView()
    private let dark = UIColor(red: 0.059, green: 0.082, blue: 0.102, alpha: 1)

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = dark

        let cfg = WKWebViewConfiguration()
        cfg.allowsInlineMediaPlayback = true
        cfg.websiteDataStore = .default()
        cfg.applicationNameForUserAgent = "UstaDefteriIOS/1.0"
        // Mağaza sürümü olduğunu sayfa yüklenmeden bildir
        let flag = WKUserScript(source: "window.UD_STORE='ios';try{localStorage.setItem('ud.store','ios')}catch(e){}",
                                injectionTime: .atDocumentStart, forMainFrameOnly: true)
        cfg.userContentController.addUserScript(flag)
        // Yakınlaştırmayı kapat: kutuya dokununca ya da iki parmakla sayfa büyüyüp kaymasın
        let noZoom = WKUserScript(source: """
            (function(){var m=document.querySelector('meta[name=viewport]');
            if(!m){m=document.createElement('meta');m.name='viewport';document.head.appendChild(m)}
            m.content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';
            document.addEventListener('gesturestart',function(e){e.preventDefault()},{passive:false});
            document.documentElement.style.overflowX='hidden';})();
            """, injectionTime: .atDocumentEnd, forMainFrameOnly: true)
        cfg.userContentController.addUserScript(noZoom)
        cfg.userContentController.add(pay, name: "udpay")

        web = WKWebView(frame: .zero, configuration: cfg)
        pay.web = web
        web.navigationDelegate = self
        web.uiDelegate = self
        web.isOpaque = false
        web.backgroundColor = dark
        web.scrollView.backgroundColor = dark
        web.scrollView.bounces = false
        web.scrollView.delegate = self
        web.scrollView.pinchGestureRecognizer?.isEnabled = false
        web.scrollView.showsHorizontalScrollIndicator = false
        web.allowsBackForwardNavigationGestures = true
        web.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(web)
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            web.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            web.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: view.trailingAnchor)
        ])

        buildOffline()
        web.load(URLRequest(url: home))
    }

    private func buildOffline() {
        let title = UILabel()
        title.text = "İnternet bağlantısı yok"
        title.textColor = .white
        title.font = .boldSystemFont(ofSize: 22)
        let sub = UILabel()
        sub.text = "Bağlantınızı kontrol edip tekrar deneyin."
        sub.textColor = UIColor(white: 0.8, alpha: 1)
        sub.font = .systemFont(ofSize: 16)
        sub.numberOfLines = 0
        sub.textAlignment = .center
        let btn = UIButton(type: .system)
        btn.setTitle("Tekrar dene", for: .normal)
        btn.titleLabel?.font = .boldSystemFont(ofSize: 18)
        btn.tintColor = UIColor(red: 1, green: 0.6, blue: 0.12, alpha: 1)
        btn.addTarget(self, action: #selector(retry), for: .touchUpInside)
        offline.axis = .vertical
        offline.alignment = .center
        offline.spacing = 14
        [title, sub, btn].forEach { offline.addArrangedSubview($0) }
        offline.isHidden = true
        offline.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(offline)
        NSLayoutConstraint.activate([
            offline.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            offline.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            offline.leadingAnchor.constraint(greaterThanOrEqualTo: view.leadingAnchor, constant: 24)
        ])
    }

    @objc private func retry() {
        offline.isHidden = true
        web.isHidden = false
        web.load(URLRequest(url: web.url ?? home))
    }

    private func showOffline() {
        web.isHidden = true
        offline.isHidden = false
    }

    // MARK: Yakınlaştırma kapalı

    func scrollViewWillBeginZooming(_ scrollView: UIScrollView, with view: UIView?) {
        scrollView.pinchGestureRecognizer?.isEnabled = false
    }

    func scrollViewDidScroll(_ scrollView: UIScrollView) {
        if scrollView.contentOffset.x != 0 { scrollView.contentOffset.x = 0 }   // yana kayma olmasın
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        webView.scrollView.setZoomScale(1, animated: false)
    }

    // MARK: Gezinme

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { decisionHandler(.cancel); return }
        let scheme = (url.scheme ?? "").lowercased()
        if scheme == "about" || scheme == "blob" || scheme == "data" { decisionHandler(.allow); return }
        if scheme != "http" && scheme != "https" {
            UIApplication.shared.open(url)          // tel:, whatsapp:, mailto:, maps:
            decisionHandler(.cancel); return
        }
        let host = (url.host ?? "").lowercased()
        let inApp = host == appHost || host.hasSuffix("." + appHost)
        let mainFrame = action.targetFrame?.isMainFrame ?? true
        if mainFrame && !inApp {
            UIApplication.shared.open(url)          // wa.me, haritalar, dış siteler
            decisionHandler(.cancel); return
        }
        decisionHandler(.allow)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        let code = (error as NSError).code
        if code == NSURLErrorCancelled || code == 102 { return }
        showOffline()
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }

    // window.open / target=_blank
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = action.request.url {
            let host = (url.host ?? "").lowercased()
            if host == appHost || host.hasSuffix("." + appHost) { webView.load(action.request) }
            else { UIApplication.shared.open(url) }
        }
        return nil
    }

    // MARK: alert / confirm / prompt

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "Tamam", style: .default) { _ in completionHandler() })
        present(a, animated: true)
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "Vazgeç", style: .cancel) { _ in completionHandler(false) })
        a.addAction(UIAlertAction(title: "Tamam", style: .default) { _ in completionHandler(true) })
        present(a, animated: true)
    }

    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String, defaultText: String?,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
        let a = UIAlertController(title: nil, message: prompt, preferredStyle: .alert)
        a.addTextField { $0.text = defaultText }
        a.addAction(UIAlertAction(title: "Vazgeç", style: .cancel) { _ in completionHandler(nil) })
        a.addAction(UIAlertAction(title: "Tamam", style: .default) { _ in completionHandler(a.textFields?.first?.text) })
        present(a, animated: true)
    }

    // Kamera/mikrofon izni: uygulama izni verildiyse sayfa için tekrar sorma
    @available(iOS 15.0, *)
    func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin,
                 initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType,
                 decisionHandler: @escaping (WKPermissionDecision) -> Void) {
        decisionHandler(origin.host == appHost ? .grant : .deny)
    }
}
