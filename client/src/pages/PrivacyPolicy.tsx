import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-orange-600 text-center">
              Privacy Policy
            </CardTitle>
            <p className="text-center text-gray-600">
              Website: https://www.financialfriend.in/ <br />
              Owner: Financial Friend – SEBI-registered Financial Planning & Mutual Fund Advisory Firm
            </p>
          </CardHeader>
          <CardContent className="prose prose-lg max-w-none">
            <div className="space-y-8">
              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">1. Introduction</h2>
                <p className="text-gray-700 leading-relaxed">
                  At Financial Friend, we value your trust and respect your privacy. This Privacy Policy explains how we collect, use, and protect the personal information you share with us when you interact with our website, services, or representatives.
                </p>
                <p className="text-gray-700 leading-relaxed">
                  By using our services, you agree to the terms outlined in this Privacy Policy.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">2. Information We Collect</h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  We may collect the following information from you when you visit our website, fill out a form, or contact us:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-gray-700">
                  <li><strong>Personal Information:</strong> Name, email address, phone number, and any other details you voluntarily provide.</li>
                  <li><strong>Financial Information:</strong> Details you provide while seeking financial advice or consultation.</li>
                  <li><strong>Website Usage Data:</strong> Information collected through cookies, analytics, and browsing activity.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">3. How We Use Your Information</h2>
                <p className="text-gray-700 leading-relaxed mb-4">Your information will only be used for:</p>
                <ul className="list-disc pl-6 space-y-2 text-gray-700">
                  <li><strong>Responding to Inquiries:</strong> To contact you regarding your questions, requests, or service requirements.</li>
                  <li><strong>Service Improvement:</strong> To enhance our offerings and provide better financial guidance.</li>
                  <li><strong>Business Growth:</strong> To share relevant updates, offers, or information that align with our services.</li>
                  <li><strong>Legal Compliance:</strong> To meet legal, regulatory, and compliance requirements.</li>
                </ul>
                <p className="text-gray-700 leading-relaxed mt-4">
                  We do not sell, rent, or share your personal information with any third party for marketing or any unrelated purposes.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">4. Data Storage & Security</h2>
                <p className="text-gray-700 leading-relaxed">
                  We store your personal data securely and take reasonable steps to protect it from unauthorized access, misuse, or disclosure.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">5. Your Rights</h2>
                <p className="text-gray-700 leading-relaxed mb-4">You have the right to:</p>
                <ul className="list-disc pl-6 space-y-2 text-gray-700">
                  <li>Access the information we hold about you.</li>
                  <li>Request corrections or updates to your data.</li>
                  <li>Withdraw your consent for communication at any time.</li>
                </ul>
                <p className="text-gray-700 leading-relaxed mt-4">
                  To exercise these rights, you can contact us at:
                </p>
                <div className="bg-orange-50 p-4 rounded-lg mt-4">
                  <p className="text-gray-700">
                    📧 <strong>Email:</strong> info@financialfriend.in <br />
                    📞 <strong>Phone:</strong> +91 9981998013 (for inquiries only)
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">6. Cookies & Tracking</h2>
                <p className="text-gray-700 leading-relaxed">
                  Our website may use cookies to improve user experience. You can disable cookies in your browser settings if you prefer.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">7. Changes to this Privacy Policy</h2>
                <p className="text-gray-700 leading-relaxed">
                  We may update this Privacy Policy from time to time. The latest version will always be available on our website.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">8. Contact Us</h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  If you have any questions about this Privacy Policy or how your data is handled, please contact:
                </p>
                <div className="bg-orange-50 p-6 rounded-lg">
                  <p className="text-gray-700">
                    <strong>Financial Friend</strong><br />
                    🌐 <strong>Website:</strong> https://www.financialfriend.in/<br />
                    📞 <strong>Phone:</strong> +91 9981998013<br />
                    📧 <strong>Email:</strong> info@financialfriend.in
                  </p>
                </div>
              </section>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}