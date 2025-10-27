import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-orange-600 text-center">
              Terms and Conditions
            </CardTitle>
            <p className="text-center text-gray-600">
              Welcome to Financial Friend - https://www.financialfriend.in/
            </p>
          </CardHeader>
          <CardContent className="prose prose-lg max-w-none">
            <div className="space-y-8">
              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">1. Acceptance of Terms</h2>
                <p className="text-gray-700 leading-relaxed">
                  By accessing or using our Site, you agree to be bound by these Terms & Conditions and our Privacy Policy. If you do not agree, you should stop using the Site immediately.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">2. Services Provided</h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  Financial Friend offers financial advisory and planning services, including but not limited to:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-gray-700">
                  <li>Investment planning</li>
                  <li>Tax planning</li>
                  <li>Retirement planning</li>
                  <li>Mutual fund advisory</li>
                  <li>Financial goal setting and analysis</li>
                </ul>
                <p className="text-gray-700 leading-relaxed mt-4">
                  All services provided are for informational and educational purposes and should not be considered as guaranteed financial outcomes.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">3. Collection and Use of User Data</h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  When you interact with our Site, we may collect personal information such as:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-gray-700">
                  <li>Full Name</li>
                  <li>Email Address</li>
                  <li>Contact Number</li>
                  <li>Financial Information (as voluntarily provided)</li>
                  <li>Other details you share during inquiries or consultations</li>
                </ul>
                
                <h3 className="text-xl font-semibold text-gray-800 mb-3 mt-6">Purpose of Data Collection:</h3>
                <ul className="list-disc pl-6 space-y-2 text-gray-700">
                  <li>To respond to your inquiries and provide requested services</li>
                  <li>To improve our services and website experience</li>
                  <li>To contact you for financial planning discussions, follow-ups, and relevant updates</li>
                  <li>To use the data for internal business growth purposes such as analytics, service enhancement, and client relationship management</li>
                </ul>
                <p className="text-gray-700 leading-relaxed mt-4">
                  We will not sell, rent, or share your data with third parties for marketing purposes without your explicit consent.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">4. Phone Number Usage</h2>
                <p className="text-gray-700 leading-relaxed">
                  Any phone number you provide may be used by Financial Friend solely for inquiry purposes, follow-up communication, and service updates. We may also send relevant information or offers that align with your expressed interest in our services.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">5. Limitation of Liability</h2>
                <p className="text-gray-700 leading-relaxed">
                  We strive to provide accurate and updated financial insights; however, we do not guarantee future returns or financial success. You agree that Financial Friend will not be liable for any loss or damages arising from the use of our Site or services.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">6. Third-Party Links</h2>
                <p className="text-gray-700 leading-relaxed">
                  Our Site may contain links to external websites. We are not responsible for the content, privacy policies, or practices of these third-party sites.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">7. Changes to Terms</h2>
                <p className="text-gray-700 leading-relaxed">
                  We may update these Terms & Conditions from time to time. Any changes will be reflected on this page with a new "Last Updated" date. Continued use of our Site after changes means you accept the updated terms.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">8. Contact Information</h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  If you have any questions about these Terms & Conditions, you can contact us at:
                </p>
                <div className="bg-orange-50 p-6 rounded-lg">
                  <p className="text-gray-700">
                    <strong>Financial Friend</strong><br />
                    📍 <strong>Location:</strong> Jaipur, India<br />
                    📧 <strong>Email:</strong> info@financialfriend.in<br />
                    📞 <strong>Phone:</strong> +91 9981998013 — used only for inquiry purposes<br />
                    🌐 <strong>Website:</strong> https://www.financialfriend.in/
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