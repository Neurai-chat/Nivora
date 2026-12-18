
const address = document.getElementById("address");
const form = document.getElementById("address-form");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  window.nivora.navigate(address.value);
});

document.getElementById("back").addEventListener("click", () => {
  window.nivora.back();
});

document.getElementById("forward").addEventListener("click", () => {
  window.nivora.forward();
});

document.getElementById("reload").addEventListener("click", () => {
  window.nivora.reload();
});

window.nivora.onAddressChanged((url) => {
  address.value = url;
});
