const axios = require("axios");

const tokenData = {
  token: null,
  tokenExpirationDate: null,
};

async function getToken() {

  const now = new Date();
  
  if (tokenData.token != null && tokenData.tokenExpirationDate != null && now <= tokenData.tokenExpirationDate) {
    console.log("Token not expired.");
    return tokenData.token;
  }

  const payload = {
    client_id: process.env.ARTSY_CLIENT_ID,
    client_secret: process.env.ARTSY_CLIENT_SECRET,
  };

  const response = await axios.post(
    `${ARTSY_BASE_URL}/tokens/xapp_token`,
    null,
    { params: payload }
  );

  const data = response.data;
  tokenData.token = data.token;
  tokenData.tokenExpirationDate = new Date(data.expires_at);
  console.log(
    `Got New token: ${tokenData.token}, Expires at: ${tokenData.tokenExpirationDate}`
  );
  return tokenData.token;
}

module.exports = { getToken }; 