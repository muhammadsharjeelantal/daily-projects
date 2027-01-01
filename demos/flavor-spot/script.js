// Bootstrap opens the preview modal with the clicked dish.
const modal = document.getElementById("orderModal");
let dish = "";
modal.addEventListener("show.bs.modal", (event) => {
  const button = event.relatedTarget;
  dish = button.dataset.dish;
  document.getElementById("chosenDish").textContent = dish;
  document.getElementById("chosenPrice").textContent =
    "Rs. " + Number(button.dataset.price).toLocaleString("en-PK");
});

// Give feedback in the browser; no order is transmitted.
document.getElementById("confirmOrder").addEventListener("click", () => {
  const status = document.getElementById("orderStatus");
  status.textContent = "Demo order confirmed: " + dish + ". No real order was sent.";
  status.classList.remove("d-none");
});
