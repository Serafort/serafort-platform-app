import React from "react";
import {
  Box,
  Chip,
  List,
  ListItem,
  ListItemText,
  Paper,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";

interface OrderRow {
  id: string;
  customer: string;
  amount: string;
  status: "paid" | "pending" | "refunded";
}

const recentOrders: OrderRow[] = [
  {
    id: "#INV-2042",
    customer: "Meridian Financial Group",
    amount: "$12,400.00",
    status: "paid",
  },
  {
    id: "#INV-2041",
    customer: "Helvetia BioLabs AG",
    amount: "$4,890.00",
    status: "pending",
  },
  {
    id: "#INV-2040",
    customer: "Northstar Global Logistics",
    amount: "$11,310.00",
    status: "paid",
  },
  {
    id: "#INV-2039",
    customer: "Solstice Health Systems",
    amount: "$4,200.00",
    status: "paid",
  },
  {
    id: "#INV-2038",
    customer: "Kestrel Cloud Robotics",
    amount: "$980.00",
    status: "pending",
  },
];

const statusColor: Record<
  OrderRow["status"],
  "success" | "warning" | "default"
> = {
  paid: "success",
  pending: "warning",
  refunded: "default",
};

/**
 * Dummy widget used to exercise the widget registry and lazy-loading.
 * Renders a static list of recent orders.
 */
const RecentOrders: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 3,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        minHeight: 280,
      }}
    >
      <Box>
        <Typography variant="h6">{t("widgets.recentOrders.title")}</Typography>
        <Typography variant="body2" color="text.secondary">
          {t("widgets.recentOrders.subtitle")}
        </Typography>
      </Box>
      <List dense sx={{ flex: 1, mt: 1, overflow: "auto" }} disablePadding>
        {recentOrders.map((order) => (
          <ListItem key={order.id} disableGutters sx={{ px: 0, py: 0.75 }}>
            <ListItemText
              primary={`${order.customer} · ${order.id}`}
              primaryTypographyProps={{ variant: "body2", noWrap: true }}
            />
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography variant="body2" color="text.secondary">
                {order.amount}
              </Typography>
              <Chip
                label={order.status}
                size="small"
                color={statusColor[order.status]}
              />
            </Box>
          </ListItem>
        ))}
      </List>
    </Paper>
  );
};

export default RecentOrders;
