import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

import Home from "./pages/Home";
import LoginCustomer from "./pages/LoginCustomer";
import LoginProducer from "./pages/LoginProducer";
import SignupCustomer from "./pages/SignupCustomer";
import SignupProducer from "./pages/SignupProducer";
import ProducerDashboard from "./pages/ProducerDashboard";
import CustomerDashboard from "./pages/CustomerDashboard";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <AuthProvider>
      <Router>
        
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login-customer" element={<LoginCustomer />} />
          <Route path="/login-producer" element={<LoginProducer />} />
          <Route path="/signup-customer" element={<SignupCustomer />} />
          <Route path="/signup-producer" element={<SignupProducer />} />
          <Route path="/producer-dashboard" element={<ProducerDashboard />} />
          <Route path="/customer-dashboard" element={<CustomerDashboard />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
