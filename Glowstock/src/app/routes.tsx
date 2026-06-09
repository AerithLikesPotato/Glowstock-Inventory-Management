import { createBrowserRouter } from "react-router";
import LoginScreen from "./screens/LoginScreen";
import DashboardLayout from "./components/DashboardLayout";
import Dashboard from "./screens/Dashboard";
import InventoryList from "./screens/InventoryList";
import AddEditProduct from "./screens/AddEditProduct";
import StockAlerts from "./screens/StockAlerts";
import Reports from "./screens/Reports";
import UserManagement from "./screens/UserManagement";
import Settings from "./screens/Settings";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: LoginScreen,
  },
  {
    path: "/dashboard",
    Component: DashboardLayout,
    children: [
      { index: true, Component: Dashboard },
      { path: "inventory", Component: InventoryList },
      { path: "inventory/add", Component: AddEditProduct },
      { path: "inventory/edit/:id", Component: AddEditProduct },
      { path: "alerts", Component: StockAlerts },
      { path: "reports", Component: Reports },
      { path: "users", Component: UserManagement },
      { path: "settings", Component: Settings },
    ],
  },
]);
