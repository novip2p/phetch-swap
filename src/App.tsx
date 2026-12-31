import { useEffect } from 'react';
import { Redirect, Route, Switch, useLocation } from 'wouter';
import Home from './pages/Home';
import Order from './pages/Order';
import NotFound from './pages/NotFound';
import { Compliance, Privacy, Terms } from './pages/Legal';

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0 });
  }, [location]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/order/:id" component={Order} />
        <Route path="/terms" component={Terms} />
        <Route path="/privacy" component={Privacy} />
        <Route path="/compliance" component={Compliance} />
        {/* The admin dashboard is no longer part of the public site. */}
        <Route path="/admin">{() => <Redirect to="/" replace />}</Route>
        <Route component={NotFound} />
      </Switch>
    </>
  );
}
