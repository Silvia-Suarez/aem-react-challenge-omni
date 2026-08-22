import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useOrders } from "../hooks/useOrders";
import { useContentModel } from "../hooks/useContentModel";
import { selectCartItemCount, selectCartItems } from "@/store/cartSlice";
import { renderAccount } from "./test-utils";
import {
  TEST_LABELS,
  emptyOrder,
  emptyPage,
  errorOrdersResult,
  mergeOrder,
  orderWithItems,
  page1Payload,
  page2Orders,
  pendingOrdersResult,
  preexistingCartItem,
  successOrdersResult,
} from "./fixtures";

jest.mock("../hooks/useOrders");
jest.mock("../hooks/useContentModel");

const mockUseOrders = useOrders as unknown as jest.Mock;
const mockUseContentModel = useContentModel as unknown as jest.Mock;

function mockContentModelSuccess() {
  mockUseContentModel.mockReturnValue({
    data: {
      banner: {
        title: null,
        body: null,
        ctaLabel: null,
        ctaUrl: null,
      },
      labels: TEST_LABELS,
    },
    isPending: false,
    isError: false,
  });
}

describe("OrdersSection integration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockContentModelSuccess();
  });

  it("reorders items into the real cart and updates CartStatus", async () => {
    const user = userEvent.setup();
    mockUseOrders.mockImplementation(() =>
      successOrdersResult({
        orders: [orderWithItems],
        page: 1,
        pageSize: 3,
        totalPages: 1,
      }),
    );

    const { store } = renderAccount();

    await user.click(screen.getByRole("button", { name: /reorder/i }));

    expect(screen.getByText(/3 items added to cart/i)).toBeInTheDocument();
    expect(selectCartItemCount(store.getState())).toBe(3);
    expect(screen.getByText(/Cart: 3 items/i)).toBeInTheDocument();
  });

  it("does not render Reorder when canReorder is false", () => {
    mockUseOrders.mockImplementation(() =>
      successOrdersResult({
        orders: [emptyOrder],
        page: 1,
        pageSize: 3,
        totalPages: 1,
      }),
    );

    renderAccount();

    expect(
      screen.queryByRole("button", { name: /reorder/i }),
    ).not.toBeInTheDocument();
  });

  it("merges quantities and refreshes name/price through the real reducer", async () => {
    const user = userEvent.setup();
    mockUseOrders.mockImplementation(() =>
      successOrdersResult({
        orders: [mergeOrder],
        page: 1,
        pageSize: 3,
        totalPages: 1,
      }),
    );

    const { store } = renderAccount({
      preloadedCart: [preexistingCartItem],
    });

    expect(screen.getByText(/Cart: 1 item/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /reorder/i }));

    const items = selectCartItems(store.getState());
    expect(items).toEqual([
      {
        id: "itm_1",
        name: "Turkey Breast 6-inch",
        quantity: 3,
        price: 6.5,
      },
    ]);
    expect(selectCartItemCount(store.getState())).toBe(3);
    expect(screen.getByText(/Cart: 3 items/i)).toBeInTheDocument();
  });

  it("shows a loading state while orders are pending", () => {
    mockUseOrders.mockImplementation(() => pendingOrdersResult());

    renderAccount();

    const loading = screen.getByRole("status");
    expect(loading).toHaveTextContent(/Loading orders/i);
    expect(loading).toHaveAttribute("aria-busy", "true");
  });

  it("shows the AEM error message and Retry on page 1 failure", () => {
    mockUseOrders.mockImplementation(() => errorOrdersResult());

    renderAccount();

    expect(screen.getByText(TEST_LABELS.errorStateMessage)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /retry/i })).toBeInTheDocument();
  });

  it("recovers from page 3 failure via Previous without showing page 2 orders as page 3", async () => {
    const user = userEvent.setup();
    mockUseOrders.mockImplementation((page: number) => {
      if (page === 1) return successOrdersResult(page1Payload);
      if (page === 2) return successOrdersResult(page2Orders);
      return errorOrdersResult();
    });

    renderAccount();

    expect(screen.getByText("Order ord_page1")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /next/i }));
    expect(screen.getByText("Order ord_1004")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /next/i }));

    expect(screen.queryByText("Order ord_1004")).not.toBeInTheDocument();
    expect(screen.getByText(TEST_LABELS.errorStateMessage)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /retry/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /previous/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /previous/i }));

    expect(screen.getByText("Order ord_1004")).toBeInTheDocument();
  });

  it("shows the AEM empty-state message when there are no orders", () => {
    mockUseOrders.mockImplementation(() => successOrdersResult(emptyPage));

    renderAccount();

    const emptyState = screen.getByRole("status");

    expect(emptyState).toHaveTextContent(
      TEST_LABELS.emptyStateMessage,
    );
  });
});
