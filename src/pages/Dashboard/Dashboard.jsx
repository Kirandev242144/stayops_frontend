import { useState, useCallback } from "react";
import Reservations from "./Reservations/Reservations";
import DashboardLayout from "../../components/dashboard/layout/DashboardLayout";

import Overview from "./Overview/Overview";
import Frontdesk from "./Frontdesk/Frontdesk";
import Properties from "./Properties/Properties";
import Settings from "./Settings/Settings";
import Calendar from "./Calendar/Calendar";
import PettyCash from "./PettyCash/PettyCash";
import StorefrontStudio from "./StorefrontStudio/StorefrontStudio";
import Team from "./Team/Team";
import Housekeeping from "./Housekeeping/Housekeeping";
import Reports from "./Reports/Reports";

const Dashboard = () => {

  const [activePage, setActivePage] = useState("overview");
  const [openNewResToken, setOpenNewResToken] = useState(0);

  const handleSetActivePage = useCallback((page) => {
    setActivePage(page);
    if (page !== "reservations") {
      setOpenNewResToken(0);
    }
  }, []);

  const handleQuickNewReservation = useCallback(() => {
    setActivePage("reservations");
    setOpenNewResToken(Date.now());
  }, []);

  const handleConsumeNewResToken = useCallback(() => {
    setOpenNewResToken(0);
  }, []);

  return (
    <DashboardLayout
      activePage={activePage}
      setActivePage={handleSetActivePage}
      onQuickNewReservation={handleQuickNewReservation}
    >

      {activePage === "overview" && <Overview />}
      {activePage === "frontdesk" && <Frontdesk onNavigate={handleSetActivePage} />}
      {activePage === "reservations" && (
        <Reservations
          onNavigate={handleSetActivePage}
          openNewResToken={openNewResToken}
          onConsumeNewResToken={handleConsumeNewResToken}
        />
      )}
      {activePage === "housekeeping" && (<Housekeeping onBack={() => handleSetActivePage("frontdesk")} />)}
      {activePage === "properties" && (<Properties />)}
      {activePage === "storefront" && (<StorefrontStudio />)}
      {activePage === "settings" && (<Settings />)}
      {activePage === "calendar" && (<Calendar onNavigate={handleSetActivePage} />)}
      {activePage === "pettycash" && (<PettyCash />)}
      {activePage === "team" && (<Team />)}
      {activePage === "reports" && (<Reports />)}

    </DashboardLayout>
  );
};
export default Dashboard;