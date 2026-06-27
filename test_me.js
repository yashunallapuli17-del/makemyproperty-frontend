const axios = require('axios');
(async () => {
  try {
    const loginRes = await axios.post('http://103.189.89.112:5001/api/auth/login', {
      email: 'admin@makemypropertyz.com',
      password: 'admin123' 
    });
    console.log("Login Response Data:", loginRes.data);
    
    const token = loginRes.data.access_token || loginRes.data.token;
    
    const meRes = await axios.get('http://103.189.89.112:5001/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log("Me Response:", meRes.data);
  } catch (e) {
    if (e.response) {
       console.log("Error Status:", e.response.status);
       console.log("Error Data:", e.response.data);
       console.log("Error URL:", e.response.config.url);
    } else {
       console.log("Error:", e.message);
    }
  }
})();
