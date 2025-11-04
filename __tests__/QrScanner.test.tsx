import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import QrScanner from "@/components/QrScanner";

jest.mock("qr-scanner", () => ({
  default: class {
    static WORKER_PATH = "";
    start = jest.fn().mockResolvedValue(undefined);
    stop = jest.fn().mockResolvedValue(undefined);
    destroy = jest.fn();
  },
}));

describe("QrScanner component", () => {
  it("calls onDetected when manual table id is submitted", async () => {
    const onDetected = jest.fn();

    render(<QrScanner onDetected={onDetected} />);
    const input = screen.getByLabelText("テーブル番号を入力");
    await userEvent.type(input, "TABLE:12");
    await userEvent.click(screen.getByRole("button", { name: "メニューへ" }));

    expect(onDetected).toHaveBeenCalledWith("12");
  });

  it("shows an error when manual input is empty", async () => {
    const onDetected = jest.fn();

    render(<QrScanner onDetected={onDetected} />);
    await userEvent.click(screen.getByRole("button", { name: "メニューへ" }));

    expect(
      screen.getByText("テーブル番号を入力してください。"),
    ).toBeInTheDocument();
    expect(onDetected).not.toHaveBeenCalled();
  });
});
