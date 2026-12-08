import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

import OrdersPage from "./OrderPage.tsx";
import { getOrders } from "../services/orderService";

vi.mock("../services/orderService");

const mockGetOrders = vi.mocked(getOrders);

const mockOrders = [
  {
    orderId: 1,
    customerId: 101,
    Status: "CREATED"
  },
  {
    orderId: 2,
    customerId: 102,
    Status: "SHIPPED"
  },
  {
    orderId: 3,
    customerId: 103,
    Status: "DELIVERED"
  }
];

describe("OrdersPage", () => {

  beforeEach(() => {
    vi.resetAllMocks();
    mockGetOrders.mockResolvedValue(mockOrders);
  });

  // Test 1: Loading state
  it("displays loading message", () => {

    mockGetOrders.mockReturnValue(
      new Promise(() => {})
    );

    render(<OrdersPage title="Order Management" />);

    expect(
      screen.getByText("Loading orders...")
    ).toBeInTheDocument();
  });

  // Test 2: Successful API response
  it("displays orders in the table", async () => {

    render(<OrdersPage title="Order Management" />);

    expect(
      await screen.findByText("101")
    ).toBeInTheDocument();

    expect(
      screen.getByText("SHIPPED")
    ).toBeInTheDocument();

    expect(
      screen.getAllByRole("row")
    ).toHaveLength(4);
  });

  // Test 3: API error
  it("displays error message when API fails", async () => {

    mockGetOrders.mockRejectedValue(
      new Error("Failed to fetch orders")
    );

    render(<OrdersPage title="Order Management" />);

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent("Failed to fetch orders");
  });

  // Test 4: Search functionality
  it("filters orders by customer ID", async () => {

    const user = userEvent.setup();

    render(<OrdersPage title="Order Management" />);

    await screen.findByText("101");

    await user.type(
      screen.getByRole("searchbox"),
      "102"
    );

    expect(
      screen.getByText("102")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("101")
    ).not.toBeInTheDocument();
  });

  // Test 5: No matching orders
  it("displays no orders found message", async () => {

    const user = userEvent.setup();

    render(<OrdersPage title="Order Management" />);

    await screen.findByText("101");

    await user.type(
      screen.getByRole("searchbox"),
      "999"
    );

    expect(
      screen.getByText("No orders found.")
    ).toBeInTheDocument();
  });

  // Test 6: No additional API calls during search
  it("does not call API again while searching", async () => {

    const user = userEvent.setup();

    render(<OrdersPage title="Order Management" />);

    await screen.findByText("101");

    await user.type(
      screen.getByRole("searchbox"),
      "shipped"
    );

    expect(
      screen.getByText("SHIPPED")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("CREATED")
    ).not.toBeInTheDocument();

    expect(mockGetOrders).toHaveBeenCalledTimes(1);
  });

  // Test 7: Clear search
  it("displays all orders after clearing search", async () => {

    const user = userEvent.setup();

    render(<OrdersPage title="Order Management" />);

    await screen.findByText("101");

    const searchBox = screen.getByRole("searchbox");

    await user.type(searchBox, "102");
    await user.clear(searchBox);

    expect(
      screen.getAllByRole("row")
    ).toHaveLength(4);
  });

});