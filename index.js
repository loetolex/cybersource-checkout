const express = require('express');
const bodyParser = require('body-parser');
const crypto = require('crypto');
const cors = require('cors');

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.use(cors());

// Cybersource Sandbox Credentials
const PROFILE_ID = 'E5EA6E00-05C9-4805-B572-27E7EF7CFD88';
const ACCESS_KEY = 'db9d47a191143fe3818ff7278f001ed4';
const SECRET_KEY = '96aa9106c828469087550fcc8c9849bf1419016202e7411381e77befb1e4a60fff9e5dd3d4174e4a9f9ff371f0fdff52ca783ac9fa41420a8e2a57fd7b88fa50b8b0cece0ee74be2a4c28342fece8f6d3802fbbf173345acb6affbd7df33792791e740a432f242ef8d5b52f387e74a98f6b51c379e1f445ba6fbdeaf319b6af1';

// Generate HMAC-SHA256 signature
function generateSignature(fields, secretKey) {
  const signedFields = fields.signed_field_names.split(',');
  const dataToSign = signedFields.map(f => `${f}=${fields[f]}`).join(',');
  return crypto.createHmac('sha256', secretKey).update(dataToSign).digest('base64');
}

// Convert date to ISO 8601 with seconds
function convertToSignatureDate(d) {
  const [isoDate] = d.toISOString().split('.');
  return `${isoDate}Z`;
}

// Checkout route
app.get('/checkout', (req, res) => {
  const transaction_uuid = crypto.randomUUID();

  const fields = {
    access_key: ACCESS_KEY,
    profile_id: PROFILE_ID,
    transaction_uuid,
    signed_field_names:
      'access_key,profile_id,transaction_uuid,signed_field_names,unsigned_field_names,transaction_type,reference_number,amount,currency,locale,signed_date_time,override_custom_receipt_page',
    unsigned_field_names:
      'bill_to_forename,bill_to_surname,bill_to_address_line1,bill_to_address_state,bill_to_address_city,bill_to_address_country,bill_to_email,bill_to_address_postal_code,override_custom_cancel_page',
    transaction_type: 'sale',
    reference_number: `ORDER-${Date.now()}`,
    amount: '100.00',
    currency: 'USD',
    locale: 'en-us',
    override_custom_receipt_page: 'https://kareen-misadjudicated-unmomentously.ngrok-free.dev/success',
    override_custom_cancel_page: 'https://kareen-misadjudicated-unmomentously.ngrok-free.dev/cancel',
    bill_to_forename: 'NOREAL',
    bill_to_surname: 'NAME',
    bill_to_address_line1: '1295 Charleston Road',
    bill_to_address_state: 'CA',
    bill_to_address_city: 'Mountain View',
    bill_to_address_country: 'US',
    bill_to_email: 'null@cybersource.com',
    bill_to_address_postal_code: '94043',
    signed_date_time: convertToSignatureDate(new Date()),
  };

  fields.signature = generateSignature(fields, SECRET_KEY);

  // Log for debugging
  console.log('Generated Fields:', fields);

  res.render('checkout', {
    fields,
    actionUrl: 'https://testsecureacceptance.cybersource.com/pay',
  });
});

// Success route
app.post('/success', (req, res) => {
  console.log('Payment Success:', req.body);
  res.send('Payment successful!');
});

// Cancel route
app.post('/cancel', (req, res) => {
  console.log('Payment Canceled:', req.body);
  res.send('Payment canceled!');
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
