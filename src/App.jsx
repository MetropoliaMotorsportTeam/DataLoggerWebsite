import { BrowserRouter as Router, useLocation } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import "./index.css";
import Feedback from "./components/Feedback/Feedback";

const HIDE_FEEDBACK_ON = ["/login", "/admin"];

function FeedbackVisibility() {
  const { pathname } = useLocation();

  if (HIDE_FEEDBACK_ON.includes(pathname)) {
    return null;
  }

  return <Feedback />;
}

function App() {
  return (
    <>
      <Router>
        <AppRoutes />
        <FeedbackVisibility />
      </Router>
    </>
  );
}

export default App;
