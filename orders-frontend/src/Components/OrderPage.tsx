import { useEffect, useMemo, useState } from "react";
import type { Order } from "../types/Order";
import { getOrders } from "../services/orderService";

interface OrdersPageProps {
  title: string;
}

interface OrdersState {
  orders: Order[];
  loading: boolean;
  error: string | null;
}

export default function OrdersPage({
  title
}: OrdersPageProps) {

  const [state, setState] = useState<OrdersState>({
    orders: [],
    loading: true,
    error: null
  });

  const [search, setSearch] = useState<string>("");

  useEffect(() => {

    const controller = new AbortController();

    const loadOrders = async () => {
      try {

        const data = await getOrders(controller.signal);

        if (!controller.signal.aborted) {
          setState({
            orders: data,
            loading: false,
            error: null
          });
        }

      } catch (error: unknown) {

        if (controller.signal.aborted) return;

        setState({
          orders: [],
          loading: false,
          error: error instanceof Error
            ? error.message
            : "Something went wrong"
        });
      }
    };

    void loadOrders();

    return () => controller.abort();

  }, []);

  const filteredOrders = useMemo(() => {

    const query = search.trim().toLowerCase();

    return state.orders.filter(order =>
      String(order.orderId || "").toString().includes(query) ||
      String(order.customerId || "").toString().includes(query) ||
      String(order.Status || "").toLowerCase().includes(query)
    );

  }, [state.orders, search]);

  return (
    <div className="orders-container">

      <h1>{title}</h1>

      <label htmlFor="search">Search orders</label>

      <input
        id="search"
        type="search"
        className="search-input"
        placeholder="Search by order ID, customer ID or status"
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      {state.loading && (
        <p role="status">Loading orders...</p>
      )}

      {state.error && (
        <p role="alert" className="error">
          {state.error}
        </p>
      )}

      {!state.loading && !state.error && (
        <>
          <p className="order-count">
            Showing {filteredOrders.length} of{" "}
            {state.orders.length} orders
          </p>

          {filteredOrders.length === 0 ? (
            <p className="empty-state">
              No orders found.
            </p>
          ) : (
            <table className="orders-table">
              <thead>
                <tr>
                  <th scope="col">Order ID</th>
                  <th scope="col">Customer ID</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map(order => (
                  <tr key={order.orderId}>
                    <td>{order.orderId}</td>
                    <td>{order.customerId}</td>
                    <td>
                      <span className="order-status">
                        {order.Status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

    </div>
  );
}