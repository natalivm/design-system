/* @ds-bundle: {"format":4,"namespace":"Cashout","components":[{"name":"Button"},{"name":"AmountHero"},{"name":"Pill"},{"name":"InfoRow"},{"name":"Countdown"},{"name":"HistoryList"},{"name":"HistoryHeader"},{"name":"HistorySheet"},{"name":"StatTile"},{"name":"InlineMessage"},{"name":"TabBar"},{"name":"CashoutSheet"}]} */
(function () {
  if (!window.React) return; // the React scripts did not load: define nothing, so a page's other scripts keep running
  var React = window.React, h = React.createElement;
  var ASSET = { history: "data:image/svg+xml;base64,PHN2ZyBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJub25lIiBvdmVyZmxvdz0idmlzaWJsZSIgc3R5bGU9ImRpc3BsYXk6IGJsb2NrOyIgd2lkdGg9IjQzIiBoZWlnaHQ9IjQzIiB2aWV3Qm94PSIwIDAgNDMgNDMiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxnIGlkPSJTVkciPgo8cGF0aCBpZD0iVmVjdG9yIiBkPSJNNyA1SDMxLjM1NzFMMzggMTEuNTYyNVY0MEg3VjVaIiBzdHJva2Utd2lkdGg9IjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlPSIjRjlGOEY0Ii8+CjxwYXRoIGlkPSJWZWN0b3JfMiIgZD0iTTE1IDE2LjI5MTVIMjkiIHN0cm9rZS13aWR0aD0iNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2U9IiNGOUY4RjQiLz4KPHBhdGggaWQ9IlZlY3Rvcl8zIiBkPSJNMTUgMjMuMjkxNUgyOSIgc3Ryb2tlLXdpZHRoPSI0IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZT0iI0Y5RjhGNCIvPgo8cGF0aCBpZD0iVmVjdG9yXzQiIGQ9Ik0xNSAzMC4yOTE1SDI0IiBzdHJva2Utd2lkdGg9IjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlPSIjRjlGOEY0Ii8+CjwvZz4KPC9zdmc+Cg==", star: "data:image/svg+xml;base64,PHN2ZyBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJub25lIiBvdmVyZmxvdz0idmlzaWJsZSIgc3R5bGU9ImRpc3BsYXk6IGJsb2NrOyIgd2lkdGg9Ijc5LjY1NyIgaGVpZ2h0PSI3Ni4zNjUzIiB2aWV3Qm94PSIwIDAgNzkuNjU3IDc2LjM2NTMiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiPgo8ZyBpZD0iR3JvdXAgMTAwMDAwNTM5NyI+CjxnIGlkPSJTdGFyIDQiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2RkXzBfMjQpIj4KPHVzZSB4bGluazpocmVmPSIjc3Ryb2tlMF8wXzI0IiBmaWxsPSJ1cmwoI3BhaW50MF9saW5lYXJfMF8yNCkiLz4KPG1hc2sgaWQ9InN0cm9rZTFfMF8yNCIgbWFza1VuaXRzPSJ1c2VyU3BhY2VPblVzZSIgeD0iMy4zMjg0OCIgeT0iMS4wNTcwMiIgd2lkdGg9IjczIiBoZWlnaHQ9IjY5IiBmaWxsPSJibGFjayI+CjxyZWN0IGZpbGw9IndoaXRlIiB4PSIzLjMyODQ4IiB5PSIxLjA1NzAyIiB3aWR0aD0iNzMiIGhlaWdodD0iNjkiLz4KPHVzZSB4bGluazpocmVmPSIjc3Ryb2tlMF8wXzI0Ii8+CjwvbWFzaz4KPHBhdGggZD0iTTI3Ljg4MjIgMjIuODY1TDYuMDMxNDYgMjYuNjQ1N0M1LjIzOTE3IDI2Ljc4MjggNC45MjQ0NSAyNy43NTE1IDUuNDg0ODQgMjguMzI4MUwyMC45NDAyIDQ0LjIzMDNDMjEuMTU2MyA0NC40NTI2IDIxLjI1NyA0NC43NjI2IDIxLjIxMjkgNDUuMDY5NkwxOC4wNTYzIDY3LjAxOTFDMTcuOTQxOSA2Ny44MTUgMTguNzY1OCA2OC40MTM2IDE5LjQ4NzQgNjguMDU4OEwzOS4zODcyIDU4LjI3NEMzOS42NjU1IDU4LjEzNzIgMzkuOTkxNSA1OC4xMzcyIDQwLjI2OTcgNTguMjc0TDYwLjE2OTYgNjguMDU4OEM2MC44OTExIDY4LjQxMzYgNjEuNzE1MSA2Ny44MTUgNjEuNjAwNiA2Ny4wMTkxTDU4LjQ0NDEgNDUuMDY5NkM1OC4zOTk5IDQ0Ljc2MjYgNTguNTAwNyA0NC40NTI2IDU4LjcxNjggNDQuMjMwM0w3NC4xNzIxIDI4LjMyODFDNzQuNzMyNSAyNy43NTE1IDc0LjQxNzggMjYuNzgyOCA3My42MjU1IDI2LjY0NTdMNTEuNzc0OCAyMi44NjVDNTEuNDY5MyAyMi44MTIyIDUxLjIwNTUgMjIuNjIwNSA1MS4wNjA4IDIyLjM0NjNMNDAuNzEyOSAyLjczMzM2QzQwLjMzNzcgMi4wMjIyMSAzOS4zMTkyIDIuMDIyMjEgMzguOTQ0IDIuNzMzMzZMMjguNTk2MSAyMi4zNDYzQzI4LjQ1MTQgMjIuNjIwNSAyOC4xODc3IDIyLjgxMjIgMjcuODgyMiAyMi44NjVaIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZT0idXJsKCNwYWludDFfbGluZWFyXzBfMjQpIiBtYXNrPSJ1cmwoI3N0cm9rZTFfMF8yNCkiLz4KPC9nPgo8ZyBpZD0iR3JvdXAgMTAwMDAwNTM5NiI+CjxtYXNrIGlkPSJtYXNrMF8wXzI0IiBzdHlsZT0ibWFzay10eXBlOmFscGhhIiBtYXNrVW5pdHM9InVzZXJTcGFjZU9uVXNlIiB4PSI4IiB5PSI2IiB3aWR0aD0iNjMiIGhlaWdodD0iNTkiPgo8cGF0aCBpZD0iU3RhciA0XzIiIGQ9Ik0zOC45Mjc3IDYuNTY4NTRDMzkuMzA1MiA1Ljg0ODg0IDQwLjMzNzkgNS44NTYwMyA0MC43MDUzIDYuNTgwOUw0OS43NzQ2IDI0LjQ3NTFDNDkuOTIyMiAyNC43NjYzIDUwLjIwMjYgMjQuOTY3MSA1MC41MjU4IDI1LjAxMzFMNjkuODI0MyAyNy43NTc3QzcwLjYzNjMgMjcuODczMiA3MC45NzE2IDI4Ljg2MzMgNzAuMzk2OSAyOS40NDg1TDU2LjU1MzYgNDMuNTQzQzU2LjMzMjIgNDMuNzY4NSA1Ni4yMzAzIDQ0LjA4NTUgNTYuMjc5IDQ0LjM5NzhMNTkuMjc2OCA2My42MjAyQzU5LjQwMjUgNjQuNDI2IDU4LjU2MjYgNjUuMDM1MyA1Ny44MzU2IDY0LjY2NThMNDAuMTQ3MiA1NS42NzUyQzM5Ljg2MDcgNTUuNTI5NiAzOS41MjE2IDU1LjUzMDYgMzkuMjM1OSA1NS42Nzc4TDIxLjgyODYgNjQuNjQ5NkMyMS4xMDEzIDY1LjAyNDQgMjAuMjU2MyA2NC40MTUgMjAuMzgyNCA2My42MDY3TDIzLjM3OCA0NC4zOTc4QzIzLjQyNjcgNDQuMDg1NSAyMy4zMjQ4IDQzLjc2ODUgMjMuMTAzNCA0My41NDNMOS4yMjcxOSAyOS40MTQ5QzguNjU4NzMgMjguODM2MSA4Ljk3OTc1IDI3Ljg1NyA5Ljc4MDU1IDI3LjcyNzFMMjkuMDE1OSAyNC42MDc2QzI5LjMyNjUgMjQuNTU3MiAyOS41OTUzIDI0LjM2MzYgMjkuNzQxNCAyNC4wODQ5TDM4LjkyNzcgNi41Njg1NFoiIGZpbGw9IiNGRUQ0MkQiLz4KPC9tYXNrPgo8ZyBtYXNrPSJ1cmwoI21hc2swXzBfMjQpIj4KPGVsbGlwc2UgaWQ9IkVsbGlwc2UgMTM4OSIgY3g9IjIxLjM5MjgiIGN5PSIzMC4xMDYxIiByeD0iMjQuMjczOSIgcnk9IjQ1LjAzMDUiIHRyYW5zZm9ybT0icm90YXRlKDI5LjU3NzkgMjEuMzkyOCAzMC4xMDYxKSIgZmlsbD0idXJsKCNwYWludDJfbGluZWFyXzBfMjQpIi8+CjwvZz4KPC9nPgo8L2c+CjxkZWZzPgo8ZmlsdGVyIGlkPSJmaWx0ZXIwX2RkXzBfMjQiIHg9Ii0xLjE5MjA5ZS0wNyIgeT0iLTIuOTgwMjNlLTA4IiB3aWR0aD0iNzkuNjU3IiBoZWlnaHQ9Ijc2LjM2NTMiIGZpbHRlclVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgY29sb3ItaW50ZXJwb2xhdGlvbi1maWx0ZXJzPSJzUkdCIj4KPGZlRmxvb2QgZmxvb2Qtb3BhY2l0eT0iMCIgcmVzdWx0PSJCYWNrZ3JvdW5kSW1hZ2VGaXgiLz4KPGZlQ29sb3JNYXRyaXggaW49IlNvdXJjZUFscGhhIiB0eXBlPSJtYXRyaXgiIHZhbHVlcz0iMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMTI3IDAiIHJlc3VsdD0iaGFyZEFscGhhIi8+CjxmZU9mZnNldCBkeT0iMyIvPgo8ZmVHYXVzc2lhbkJsdXIgc3RkRGV2aWF0aW9uPSIyLjEiLz4KPGZlQ29tcG9zaXRlIGluMj0iaGFyZEFscGhhIiBvcGVyYXRvcj0ib3V0Ii8+CjxmZUNvbG9yTWF0cml4IHR5cGU9Im1hdHJpeCIgdmFsdWVzPSIwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwLjkgMCIvPgo8ZmVCbGVuZCBtb2RlPSJub3JtYWwiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9ImVmZmVjdDFfZHJvcFNoYWRvd18wXzI0Ii8+CjxmZUNvbG9yTWF0cml4IGluPSJTb3VyY2VBbHBoYSIgdHlwZT0ibWF0cml4IiB2YWx1ZXM9IjAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDEyNyAwIiByZXN1bHQ9ImhhcmRBbHBoYSIvPgo8ZmVPZmZzZXQgZHk9IjEiLz4KPGZlR2F1c3NpYW5CbHVyIHN0ZERldmlhdGlvbj0iMS4wNSIvPgo8ZmVDb21wb3NpdGUgaW4yPSJoYXJkQWxwaGEiIG9wZXJhdG9yPSJvdXQiLz4KPGZlQ29sb3JNYXRyaXggdHlwZT0ibWF0cml4IiB2YWx1ZXM9IjAgMCAwIDAgMC44OTcyMzYgMCAwIDAgMCAwLjU2ODI0OSAwIDAgMCAwIDAgMCAwIDAgMC43MiAwIi8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW4yPSJlZmZlY3QxX2Ryb3BTaGFkb3dfMF8yNCIgcmVzdWx0PSJlZmZlY3QyX2Ryb3BTaGFkb3dfMF8yNCIvPgo8ZmVCbGVuZCBtb2RlPSJub3JtYWwiIGluPSJTb3VyY2VHcmFwaGljIiBpbjI9ImVmZmVjdDJfZHJvcFNoYWRvd18wXzI0IiByZXN1bHQ9InNoYXBlIi8+CjwvZmlsdGVyPgo8bGluZWFyR3JhZGllbnQgaWQ9InBhaW50MF9saW5lYXJfMF8yNCIgeDE9IjQzLjgzNzkiIHkxPSIzMi42NjA4IiB4Mj0iNTcuMDQ1NSIgeTI9IjY2Ljg1ODkiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj4KPHN0b3Agc3RvcC1jb2xvcj0iI0Y0QTEwMCIvPgo8c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNGRkVFMDMiLz4KPC9saW5lYXJHcmFkaWVudD4KPGxpbmVhckdyYWRpZW50IGlkPSJwYWludDFfbGluZWFyXzBfMjQiIHgxPSIzOS44Mjg1IiB5MT0iMS4wNTcwMiIgeDI9IjQ1LjUxOTEiIHkyPSI3My40MzA2IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+CjxzdG9wIHN0b3AtY29sb3I9IiNGRkRDNTIiLz4KPHN0b3Agb2Zmc2V0PSIwLjc4MzY1NCIgc3RvcC1jb2xvcj0iI0ZGQjcyQiIvPgo8c3RvcCBvZmZzZXQ9IjAuOTgwNzY5IiBzdG9wLWNvbG9yPSIjRkRGRjBCIi8+CjwvbGluZWFyR3JhZGllbnQ+CjxsaW5lYXJHcmFkaWVudCBpZD0icGFpbnQyX2xpbmVhcl8wXzI0IiB4MT0iMjguNjg0OSIgeTE9IjYuNDkxNTEiIHgyPSIyMS4zOTI4IiB5Mj0iNzUuMTM2NiIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPgo8c3RvcCBzdG9wLWNvbG9yPSIjRkZGNzEyIi8+CjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI0Y5RkZCQiIgc3RvcC1vcGFjaXR5PSIwIi8+CjwvbGluZWFyR3JhZGllbnQ+CjxwYXRoIGlkPSJzdHJva2UwXzBfMjQiIGQ9Ik0zOC45NDQgMi43MzMzNkMzOS4zMTkyIDIuMDIyMjEgNDAuMzM3NyAyLjAyMjIxIDQwLjcxMjkgMi43MzMzNkw1MS4wNjA4IDIyLjM0NjNDNTEuMjA1NSAyMi42MjA1IDUxLjQ2OTMgMjIuODEyMiA1MS43NzQ4IDIyLjg2NUw3My42MjU1IDI2LjY0NTdDNzQuNDE3OCAyNi43ODI4IDc0LjczMjUgMjcuNzUxNSA3NC4xNzIxIDI4LjMyODFMNTguNzE2OCA0NC4yMzAzQzU4LjUwMDcgNDQuNDUyNiA1OC4zOTk5IDQ0Ljc2MjYgNTguNDQ0MSA0NS4wNjk2TDYxLjYwMDYgNjcuMDE5MUM2MS43MTUxIDY3LjgxNSA2MC44OTExIDY4LjQxMzYgNjAuMTY5NiA2OC4wNTg4TDQwLjI2OTcgNTguMjc0QzM5Ljk5MTUgNTguMTM3MiAzOS42NjU1IDU4LjEzNzIgMzkuMzg3MiA1OC4yNzRMMTkuNDg3NCA2OC4wNTg4QzE4Ljc2NTggNjguNDEzNiAxNy45NDE5IDY3LjgxNSAxOC4wNTYzIDY3LjAxOTFMMjEuMjEyOSA0NS4wNjk2QzIxLjI1NyA0NC43NjI2IDIxLjE1NjMgNDQuNDUyNiAyMC45NDAyIDQ0LjIzMDNMNS40ODQ4NCAyOC4zMjgxQzQuOTI0NDUgMjcuNzUxNSA1LjIzOTE3IDI2Ljc4MjggNi4wMzE0NiAyNi42NDU3TDI3Ljg4MjIgMjIuODY1QzI4LjE4NzcgMjIuODEyMiAyOC40NTE0IDIyLjYyMDUgMjguNTk2MSAyMi4zNDYzTDM4Ljk0NCAyLjczMzM2WiIvPgo8L2RlZnM+Cjwvc3ZnPgo=", tip: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAABxCAYAAAB2mOUiAAAACXBIWXMAACxLAAAsSwGlPZapAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAOdEVYdFNvZnR3YXJlAEZpZ21hnrGWYwAAL25JREFUeAHtfQm0ZVdZ5t77DHd6Y1UqVfVSGUmYAi4wONJIbJtGaVu7dSXYuOyOjeKylaGXSdtq2wSX4ozoUlRAjAIdJQ0y20ZYSQyEMaCQCpCQmaSGN9/hzHvv/v7/3+e+ApNKVb0bF67lXuvWe++ee885+9v///3jPqXUv4yTDq3+iccX3/N982evrJzfjTpPqZy7OPLmAhOrjkmijvLOK6sr/JMp5x9ylX7EudE9wyPVg7f9RXXkyhtusOqfeDzhAN130+Xd5bln/aveIL3MG/t8ZeJLTWz2Kqv62li+Ae+d0t4rh/sx+ItvCz/wi7LOee30ZlPYh73TNyvVfGa0tvHpAy+8/k6t+SNP6HhCALr7976nc953XXSx1d2XRmnnBzCRFa1djOniqJOXxty80Zg9/0pTJYi04z/wq9cEEQ4zVprvNMLvBqDpvMmq231ZX3d8de39F//AXx1XT9CYKUD+0y/rb/no33QWl/5LHEcvwuy6RltPgEBKGAe+oCEwtCIB0FqzrHjv+TeSHRIaFaRK0xErf7Os4XcGDWBpkzhb+/vronnX6Njqm8/5/hu+pGY8ZgbQ5NafvCw5sPw6FZvnaU2SAvXRIivGkHxoQYSR0aJLAojoCQBkMOhX/qpjmfLW0kk0UFOGvuGs9oy5pa/gIzhXlADE+JEqK9989PYP/eolr/hyqWY0dg3Q8ZuuOrB4aP/v6jj+QSytUUZ4lBEB+2ojk1CkTfjbhysSNgQSa5pvFKmUVpZwIHDkBEDCWUYBeNMb1vuaJK0RgYI4+cpqvoKOcYpE140+Wm7lr/jwm4bvmgWp7wqg8Z0/84Kk1/0TzP2QkAekIDIsLFABrQzUIIqw7EDJkNQAMJIDHfGkMFvNvERyI2IBSbGEJQ5BUuiYJRkEACwxgBc/VUMAQm0t/8RnG3oPnzK4Xsc501VFXl+X3b/xsysvuX5N7WKcEUD+psvj/JzLXpsk3R/DfJc0TQRnghRhJswNkBhwMgDyOgYmhsTFq3hZq/hcfGSAyZXQxOOY3AP4Zs2qE3iHmdlhwobExjaKOMmoxpMXAJXD5aCD1uEr8jtJEk4BcBuxA1A5p3sKGH/cTrKfXP7Xb/kHdYbjtAHy913Vrcqz32B6yVVyNyTdkQcYACLF5FPcIMDR9HNJ6WQZ84ak+E1MfKB1chG+0IUqVVCwQunmMDRsjOONEo4SiXIAjMGi91nNGlEp6BCbNQBjbCMqSJJE7A3JciR5JGEGkhv1oaydr4w3Jy/d/8I3/606g3FaAB39mx85e/GC/W+Pe93v0r4GNEaTCqko1YqBSSHifaWSA0rF5+HvZVIpRZzi7CrmeJdnExafB4HqQCJGWtX3YnITgFIHVSOVgqgQGZPEEDlrL9IC9dKkWiQpDUlOI4CJZOFrVlSzxmcaJx5VPIfFG2TjtbVX7ft3f/5mdZrjlAFa/+APL/QuOPDHyaDzYkXcYWiiCRaq41XSAxj0WoCEXOx1co6c2hvxd9hUWcznMFZ3VQX/DrOqSDKEi8LkGRwv4LCEuuAIseaxqVeiVvieJaDwXYBFADGNWQBd4vfGk5qy66mSAbi9m288fPynL7zi+j9VpzHMqXyIOKd3wdm/n/Y7L6bJgGOxMh1lcGGVzikfD1hqTPfbQDmHNJ+WaJiA0UbsOHt6PfnBa0sqxVadfSEyaUTk/HmSOn6P32dfwDC3s+OkiP811Jg4j9TZE8dFho9rqJZODNsIHUOLidyrkY5d2d97zoE3PPDeH/1edRrjlACqD33Tj6eDwQ/TpMhsAxzcQAc31wU4c6CbC5TpXIazdWm2Ih479lwLKiBgtc2TFiRA5CpW/LtmQocqxMFfIoCN/IQWM0jkRZN1ZNDZoSY0CCjiP1kBxhbfAzB8CvwZsSsBcaxGOEPVWVief/vd7/7hp6tTHI8LUPOFa77XdDq/CYdDkxXVcQpQoE6kVjFUKn4SjNYzYKATzcvLkmO8yM8Jp28eAjQV3u1iUvRK+XcQOz4YSN3HO2DpSIBkHyqis+H8QIt9AEZZZJTwwz2pJCbpoUt6CmHAjTiVfIU/6sCZ+RCCpRf2Lu15zxfe9Z/3qlMY0ckOjj7z8n3RfO/tII4VihijOIGpxqTiPm5gXqnOk7zuXIK7jHiVWWaC27ajYsS7D4Ib1hVPQNF3FzGZeQbHBEHTAqlmCSR/h5ChybInGbxvwsaxg6mmnjZ9ll3JgAShx9aQqMwx+3EwQ3GxbTQvXjLYk0Z67kUXzd34Zzff706GwUklKJlPX4ubeapDDiKKY4h1HFZ/TjgnuYhEyovbq6bqJdRPv1P64j6AswrpI4l7Gm7uGVDPS7A0+G58MX6uYAZ9zf6SJkmJgw/F+oKpRtrvmBKtQwjv+VigtvaaWgyHwGuwHuSo6ikfcrAHVTOuUEmn+7Lznn3x96nHGY8JUPH5n3qBibv/FQzEq+f5pjuYaFer9Cyvu8/E/cUhGGK3ODBDQMeXWLF7YHgmELDzKMuBt+dNyz1wUvAT6qr3QiLOonNjyoln8SOgmazDxKa3GchbqRD9h4up4EIpETY4iq2GB07TJLzERJrcBV9s05nipfnBq9/3spW+OhOATH/ptYitWCaiiHQ5hmp0IAFzsBYX4uqpEK4XzpFVjPiGnCvh6T4AEGqWEm1WsHQUKzFBTG0Xx2OQQB31PINFqgqi9mLO5PZM5MPyByS8iKnweDhViG4Ca9ECaKIDH2gq8BYTNod+cC+aElqRPv3Z//57XqlOF6DRna/8DpjIy3AmzteQ9LAEkRMYwwmM9tHMWvmWGIhBostXXtt7PN9b9HS8P9fOQbIcwhxBSugQzq9qNtOtiRdTFXGAK8BP9cgLUU2HbgWNJxMLZ3GwG8w/3Z3zIodO4COfy7t8i96KOt25q//ftd+2R50OQGnU+TlifXLcxDJAl0k1QNA6Pp/FnBNakuCRVeRTUUB5D4kfvnex8MkUGj+lDAHKMdF6P8Jlcq30DqHwpBnLqa8g/3qvfXu14G1qL2kT9iNtIGPWdcdqK4aO7JryOnybPfSmgGXNVdzpLl/6nGf8uDpVgKq/f/k3qyR9rlcNZNKLFpAZht+jo7OEoNnnaPNfOjAFLtxQvgocZS7QZLaDYzL1hUSpyLtFukJBzH2mKR5jTXFOkmJ+R0RIKr2anp5VRQdVC6kkFW4wkJGWLKQWEMANTNpiykTkTSTnoFDETYZM+nGS/MQpA2R76ffjvuY0iz59H+wWsfWCoTlrKg3hoBd6xMs+LKsVIRj1aVhxWXuvpyLA+WdFKkW5eVXiZuuv8qqZJNqbcZRE0wKFaWOWMIIx02ZH0CjVqMOM+E26lkm1861otiYlIOsKznZ2up3zP/767/4G9XgA3YSQAg7c8zXUS2yEoVXwbH5ND6deEn0S9z/4K6RjWwDoqGazTaqod6ILLZlCBsZTplHTuSFBPse7VLwoNJF5mxuSZJkXYp3iwR6D5nxRi3UQ3dYLmoIqqhk+InMwSeKDYE4P0m03dYWwsqB71vvP3/dDjwvQs9yTzsFtPZPTn21EybRHgU0KxU60nq5Ae0V81h3FSu7H7yknWUlGNFt9UQ9y5nh1OdxAxK2QC1IFjheQwfCTF8VyNG84HSsWNORVxcfyITZrgRDR8DvwiBiyy8EmzMkcokRP+ceKkvNX8P2mzMkHQ0jSfdH7XnZZ/6QAJUu950FH52GjKYgWDwRnNnRTbJfYUrFwiB8Lr9Rv4TekK6ID4rMGCghc4KfRPKmRh08EqVF+jPmP8R69ChBqSR6calWtTZ5JBUQFvSNZkeS/3Lj3DKSbGlQffDE1ZXYnIFHO2nkT3Aov5RIvFKDrjI1qnHSffOjbLjjnpADFc71vloSVXLUVFc8fo4TVMJCKrDJJhbdH8FkkxsjJ05xQZr0TrZdKhPDMCLe6gb+QAfWbOA0I0mee4jPK78hqk3oRgTctOPKeDj+9rEwoDInMMKB+p2Qk0YUX90G0jFO+xKOtoHnfzpx8Iv5c2k07sVPPPilAuNa3T1eNLyD3yJeEe+5rmHANCWBVAGfYTeTVN3DdLrE0rTpOYbXcqQ2fg0et1vHzGC62gblv4nvbwGOEw+AfV2rmH0+JLwLHcgVDAAnq5ZsQegkH6eAyUDZR1IxRmFowJQWSAJ5jl9ogmHU+UEZrBYkQ4DQKSLEaLPWf+bUAxe0vx//gijlkgVcMeb9Sf9E+gMViTXkVi0mVh/EtxFHkY/hjuBZxR0nGhvlSVMBp8VCgNiQ17ij+yoiYtSwAJccq0Y8wYVEfSZAJUQeAW7B2iJeT+ZzCYEhcUCvRavo8A+wk/xbEShERMwe2c+NLgDpJ8wBS1B2oJIkOPiZA/sL+fviePVFhycTJWcLFOarGCjcbWJgcaHTw9kQsLIDTpsSnOEHv2+qp90dxs4/gqwVNynPowZaqdQBEH4K0KLFSjjOHAoKfRuycamUJleN8b65VIXEQCTPTJv1dcC4ooudEW8QFBboHEbepIQZTNHQqxLVm8TEBMj23DHKkermsRLhvdtOJcyh5rigPdA5OjWCQVK2BRBG5umOYzwBX2Ed8oIlDtFvFeY5CuCsmXYlE2IXV4hGH4iKf3gZVcgE8kQq2N0GivAAk3j19kqqtVt5rc9nE2VgGNinT1AjBbL1u3VkvNMcOOINIYSa74LibxuwJ/rz/RwDFAAffSVT4UmC41lIyQ6l4PyZ6AL4jTD5xBUkMJd31GBr4JUQWRyhQxJ2RtSq4BObaiqm1kuzi8KKVHJqb1VMiZqCcmCxR6+Bd77xITDjPE6yV0IwPAY+X8CVoKZ/fhVRTyGQSJ5GUcjnbeYlBOAPHFruj3nGFUVfuFBynAClnxK/3clUGygS/xMuKGfJVIAWOJ0JaOOe9WD1NDqC3hVys9XyJIOlGJaDE95yA4YVUg0kMODU6JO3VNOwQ/vFSAmpLz45JXKobTiqyTDOiZprfdlJwbDMNhnJlkiHgpedbZhUMPrYJC+bNzXeu6kdVMeY+FnvvhQ+CNxMqCVTu1dUq0h3wpin5TkFsc0wpBs2KvbW1+AZeNIMkhtaPIga9I/PBRgdDTWBwbq0JN2KFW4THwgIEAHakiL7Xcp0O7TOyAL6NKySME39OHG8WoAb+vGWOUq3PRol+z3Lm3Orhff5RAcp8XXeROjTOxS6YSyZULvlK5dRVMOnu03AplnHCGr8P8apZWKApmnMPkdgkLZ0LepqqENcqqJEKmm4D5TBTsjPKK09oiKSwG87+IKEsXR+sroG4CX2WKteI1FEzCZV8+JwBU8er03C1VlwqSQF4cfBxPKbUF27NVle84x1uJ71yAkC6qjcwPQpMBq1foVwkjEblXyqtUOkFquDcEeE8LaTKNk8H6+VMcBJNcKD8TsC5o1aerYs+IWZigWAJVsITbIuJi9giseVSrZTQ2RkYMdVe7iGoTriEaKKRpJqYfHYBgpJIFoBlOkZlRFonQJxaP7oErd1x7NjSof0ZUhxzbWacWQwSgjKxlnSnYcMINeBTSwkmNDmxABn5g9OerZo6yS+3auO1mgLjps6gD8ZB1FtCBAlQHRO2CFVL+GzuuflD6NJKSMHxm3iD7CUxAKR9Jjg+tuHrOBVuhYokAMeyBJGfQOXfrx5TT/qZ//MjW74s1oP/xWemC3O1sqml44Jv2rLHyy+qbErzgPhIXINvJH0BSSPiZSeFfvL3nHyPV56rqWzunZOuDun9EU6Zdm4EZ9G3nESSJ141GyAWGRc+H0rV4gLwbWk3TS2QZlI+IVho+i5NCukQwwnBBlVre+wxASK066K5gxvC2CDyioi420ouXlu+OZZ/K1ZE/J5wc1b8ESoDO747qKatefIMJgNJHRt1a775PLo14+GcXGJ2PEMtpRtmYBV8zBYQzVzkxSKomqTHsT/KPCQc7Vur4ahEzceFD1Wr/SkbHFpEP1ob3fWYANGoxuWtLMe0Ug3ptpAgEty410YH/90HEykerQs9PJ7FDTcikmKkV8XL5/muyCcSjfHtwgc/h+rqIUQQdWp7hvy0vsWgkUVj/yUEpnSSRro7CHeyUHxJ37oOEgCxN4bcDx/3bQjN2XwVpQO+bJVNIAfuE18LUHziH2D5m23VEM3GLZGZyIqz4iBFJgnBfPByQxjCJVUvbpok0afBhOYKsgol45A2F74NzMkfcl5WtW2MEoqaSkeIMlX4GxMV75p6iJwTr1qOCaDS7qiow4jzn7QAec7NDFOFo2MpqjSdAatfY6u71h9p7j2pBLlj+T2uRmK5dmHidBOeuie0qrIg1k7yPW6qJWwu2Lq4YEZEGvSO2tDKW1YBWsXQzyPS6G1oimq4KYpb7YRrWBqZW6z4Pb6hEEYsG90jdZpxL1Ajf/s6OKa8doatpyUlqBvdFLVotw0pGMplpX0qTCrSkMn2+BP/9jdvzE4K0MpPvD+DKH6YO7YaJzfHfcrUCwgLSJPgfJbciAncIMTupLrAk+IOMJ4wg+Na1XTSHebk5dq/xSmZkjXzEvgrwrVNe33pA/IMWsNGwvP52SYEx5HwBUjiLRgvOTYsSpFBfdgPCuun2Tcy6QKLv2tyv72+9ZdtFvUxAaIxXq3ebeumdba8kC+tTolVKsR+tuD4nRKOqIJlchGL1IhnTmAEa6fJzApZi4lnsByMHUsfFqUJ0mDJqAg3EeE3wXJZkRZNx6jfyso58PIkSTbcs+eSqpH0Kj7TjJH75sBW7pl4kNp2uOnB1qoYbx///Je3PqweZfwjgLbHzacnm8UXlYiulsYkkQZRMyvOaCOONvmR0hAWomtSwTY0aFzoEiPR5vZdlgLmmbbpiZsyG0lxCPF7bml1LXEHlWPLJSon323vjyTGsyfNx5TEXyx4uI7NJ8qWDdfM+HOcfYxUPFhgrmyqXJfZ5MaX/fHtzSkB9NSXvnc0GVevw014AQlCyNYBFysRoVPBzVs/jTO5iNj6eI7df54AqUKYvPALSY+VMIE4jQlBzs+c0ogrwMfrMFlS5QaqxVIjksOtdSzR0ouI91nNnBWrR9zTRnyEbj3KOPZqGYB8yajTQf2hB8mttJ1suAe/vPZrj6ZejwoQjevues51RW6POyZCWU2eSA2RyYaeVUO+LuUniSDEvlofTDLlWdhNmPJD26EaVIW917atlyWMinnBF+LPNWzOhQ8FGISAeI/vi1UOpRuO2dh3ttxuHLO3TtLaDMfa5jVbPVJj5s4YjvVgj/h3VebH26O3veCX/+4L6jHGowJ07bXXNqvHR7/kWi6q2Elk7nAlUqX5ZJpk5DwKhRjIDXmJH8WO22DJJPWgp+Za8eR9UEfhmRBkavafyN210jjOkuJ16yW3Po9EFQKmk3ZFCdXiRDwCEv6iUNX2iCyhF78itBJ1Fyi8wPulqkbDocrzX1YnGY/dHzTSf1Jk9WHSXwKHV7DCFSpIQTGCWLPZ1BJH6hARmpAbDoVC2wahASSWCivASXFfWLMR77sFhKUmACjSxA6hmPTgKpBFIovFTiDZK/ho0+idiHkbSbyatZ15h6kNwMTwe5iLqonPJqO/fPor//ZudSYAXfKKvy5XHxleVUzqoaupUduyFNGNuRzhw3AzJNmVOHs+lKDhZqqQwJLsn4ArHQMhvxSkia1Tw9VUr4OV0uz1kkoF803SVouK0XEYHbZM3MFKvM7pU2Q2UQFu5Ouq3hqpalLi1JJcs4Eyo8G8ZI8InO2tz22N6l9UjzNO2mH21Jff/Om8cn+BldC2siEODe22GSxaMWmrCUpqGpGf1tCDdIjXL9aIraEYJbZELVDi4LWWz++YdDpD46epCs77SxzmVYu5km5WF1x3V1W+3J6wH87cY8OtJD2NCisdV2U+sWvHNn/hudfc+LjbqOLH+8C42rq6ky49q2Oib6aMiaiRZUdLbW8qnXS4WclP676GUyOSIfRquqlnui9MjAXbmRAYs9SEAFJUS+I81pnwGcVSw66xYrKVQ9AsTsSSD8TBaL66rWVTkGgm30SUIqzoMYfastRb66M/fO4v3PoBdQrjcbtcn/rSj46Or9avwE2NnDRna5IoDifIfR9tSrghZj9kC2NpeHDio4hEhPac4Hw6iWMlPeFDhceG2KzNWzeh65G5SIUQRrKwHEK0uXknYJcb2wDKclpjGpYhF2U6XU7ONVWhJqPhpzePu8dVrVMGiMalP33jJ1Y3sl+xQczDarJK2HGGMtlEUOBkhBFzodoNhhzxS2qUrVAArJkGoRx/6WC1JJXRBvLBWjWihuyks8UKm16UDs4f3KFJRukaiWKcCCdnFDs9GNhIkUVusny4vTX+oRf8+oe21SmOUwKIxr33xr9flvZGjjR8KHExn0A9spEU9jiQdRyAUJcpNYa3UX6bBWhTHdN8kGuDVxdKP0qO8WEGNBQPJHvSHpOYWfpfbF37ely2BrQ1nFqnXVBAIhLYVH5rmP2v5/7ibfeo0xinDNALf+vGyaSK/nflEAU5P20M4BRRiapqUXxVRy4NH6Xah/YXnpykVlXblaJOqF/x39NcjwqpDQnbtNC9ZDNCnlGpFmPrq+2CIyGKTnybLAMhR4Mup56Ry1JFXt6U5eqP1GmOUwaIxgNfGX9mOK5eK30nKuRyAqdMtqXdi53FkC4hi0Yd9TJh32bywhbnkDQKMUBIwomABKsnCXhODjAjh2vxKWi7AY7WWanZobUShHLLBRLrca8n+z/IEFbV8OEHRj/1ndfe3KjTHKcFEF3gCxP9urxs7uU2fykfBkIFOdQZ15hM1Nbniaul4yy0m7XgKDkoLoLUopWfVkeDgKrWNLb5spCjk+IAfG5KmRRWtFP7aZ5VpcgzpzHXWkh6Njez33rhb3/si+oMxmkBRONFr/jrYV7Z1zvaVhkbseBRKFOAi7zssmVzzwcj/NZJQp04tLKatmrMWin9p7J9Ve3UxQPnq7ZKJZjz8dD/5vJKPGTRLMkxA7yk3/fcuY9RZOUX779j/IfqDMdpA0Rj9aPn/lFdu3u94b2otKLSMgUyNE2Be0tkc50KO3dpw50xsp+VsTE7CfUQRksHa5i9NMd7KSWJ5nKxLVJygDQHVo3zSD74WV5JZ32nQzEZbUMg0+erSf7al1x/+xnvWz0jgJ7zxjfWVeneBIA87eFgkEitqN2/zrjgbTpzyPfOwdqTuPe9gkPJGydoYSMtUmCk9BL2UwhCktNm4Nv9Y9xEHIV9ZFDtiFMswvouVGwl2jE66fYUBaN0lmJS3Ds5Ovqw2sU4I4Bo3PPQ6ltghY+5mOMgSAlmaqS+ygkiKqf0lnjDnYvhqHW7SiURd3rxRriEvtMCZuRFxJvSFk8TNs0xmFT65N8N7bgyXPDXTWNbqWHVItCiFF59p4vPdSTWs83//Y7X335E7WKcMUDPvea245V1H+QNvDQB8JGhHX54KVvIxrbe+VovPVuZxafhxpcUxB8xESojBCpAilJIH4GURHwOerHaRrRRLmLA6Jzc/C3vSUNEYGuuumgt1hLfSwZ9hFtd/q5zdTEZT65XuxyPG4udbESNvxU386OsHJHl/RYuMtLcOniK1/3zeXW55bl7ULtjH5Byj5HMH9fP6DuhWmokcS/teJaKl7SRxU5DGCOhA1d2eXtBFLo3SDOh6qY7p1mVmbft3XcWX9n1oyrOWIJoDIfVJ3HLQ267M6xm0qiUQlq6KzQbxfsZaGNKvNfrhWcoD+/WJ13Keyoh84S8Xd9KEJErSSNvNeedliJRsuNoemne+MJ0TxlCbuOm83QVbfqjhJK19Z0/eu39hdrl2BVA56Xpl8qypJSBVAfllJr3szLv8s4d3e5A1L3zIWU98Y3ocUG0e5GavDFDVil+BdbmslZETdpSePQ6bNRgVwfCSpGM+A6GN/SmnCmkzb5I36qysg+oGYxdAaSvvMHaUn1cHJad3iXuJpXna4hl4g5BEHgMyxbTTiDaNZR6Yl1Kk1IembosxOOJxEs2sgtarKP2rTdk2B0Im3iDVSMJM2nKaRdqaYjgFY3G1WfUDMauAKJRVc2d3IHXbprgYkLBDZ4k6jwhqCB1cVIjAzsrvHsx5V5H2YJJ2ygj3hZI1iu43oJBFJwjFWLZ9ndxEQI/Afwk5T5VuoumLgnXmTwqZ9cATbazu1Vonpz2DVIGY/xlzX3SLrTUUZdscZ/0CmmSGgaHOuA9b5hhQCK5Jd67qtsnx2jewSnUzzfc1mdCi6G0sWgAriJOFlVluQ2ZOqZmMHZlxWhYE91jS1iwVNw1EzeSDs3XtI2/qM3gAln5Au5Is668ar1pJw2WwQsmKZNNL+wxU0ZQlEqylNI+pqYp8FaSvBQKyVdKuOXGoZiARXn4E3eXIzWDsWuAyswdsZXfhBDs0e2NN5VirhndhQT5Mdx8Tz7stMgAl/Vcu/PFh+aQ0IXaqtS0s1fa9SSuDUm4EMCG5nHP++4Nt+hwOaeoH/6pN9w8VjMYu1ax0j28YW1zh29CIp5eZY4MIT3yBqpCe0M5kUM8RFvIo+nEdYi/d/qIQpOVbasiHOHrtvPF0CNxXNuA4FTbpworRo1ainqAkHNW+bj+mJrR2DVAz/mJ2+tyUt3qy5qqnlKuLjNUDzJ+UhSv/PghpeqxtN3Rw0dcSYkcHM6pOE6pEuBJx6QM0QLNXRyh3OTrBl9HpqjiR+Dws02aWho/YBqBLR1HqaeauPuOjt+uZjR2DRCNzfXir5COHbtQ3PMFJp1tYwZl+9ga/H1EuQy8WW0ju46yTJ2Dw+lF9X5UJCnphSKlKmvquMX79LdVTdnwi/LNdVEDyAanpfctRfNcnbYwdShL6abIVD0pPvWDv3HLl9WMxkwAetqPf+D2ra3m+qbA6tKjaarGuyFyQ2OoFwHBOWGyYkNkHjcAwpZXVFNDbVyXOQCjlG2J4xWD67IKCfaKCpQg99rbrFbNBCBl1pdZo6vS4nTkLbP0UH+zp1IzALKbm5Pf/tpW3t0MrWY07vud/7DUOxTd0U/UijaOAnBJg8zPKdPvSorwxC0EXkoPlEtlsuXeIGrwcDxhKi2RNLIE1dBcqBX9pMoK8R092g3OoTe9Pj36DWnVRpWFv+5Z//19L50lQLu2Yu14956XPC0+/nDyH5c/qoAHl2po73pkUcdHsc5Q5G6knypUQELzgudSMhW6qPhHHSXcfABAiJJqVHQtdXGUTte1lInIkOF8bPXqPAedNfq2B4y/zT7rGxeu/pXzcHgmYQaNmUjQ69/+zu/wvf3vG2Xl/OiBO9XzOn+vvmX/Glwbh+yHZAKjmAJaE573FhJdXh4cyc2q4bFaTSN1dwKDwKoqy8fokaWtC0BFg6phHvL3rzv1rvvm1WjpEnX2hU/xg8W9D37ltr+79P3vf2OmZjAitctx7bXXmu45z/oz05m/eG5hUQ/OWlF3u/PVLQ/vVWvbkcqLhniJai/UCKUb7qEy0uRtuT9Uh+Y0LhVT2EKlegIFhhES5FDABWBIzo/HtT62WqnPPWTVRx/Q/r0P7VW3Zk9SyaFnqvkDF6q5pbNQYe4vpMtnPfjZW94zk1hs1yrW7L3ofNz7t8ZSKfTduQX9lLP2+OjSpxG/qIcnE314NEJqpPBquOl7dlv37Ej3fOEj8l3I0uGl68ojAadrSEUJQHKoWwWjVgCsUWPUsInVUA98nfRVNA+RXKYgL/XzMUX+1M4LxzTt8tP4sA7fiVt7k5rB2DVAabowhxVPqFGp4X3QnHnV873UX3z2gj574QCrmXO0CYaECGoDQi6hRgURa2V9Dr5BKQmvCvXHWkXURVaUnky+OJ6NSuEEDmDVJpNcZaOxRiEQrhH4KYcax43qDjhk5Qp31RR9NaOxa4DGW6ubSbqQOxf16AEHPnS+kPN8ZCvyKRa714l9ggWP4fH2kcro4c1G4i5+iGZpGSydAYhxYf0kr/X6JKeKqRoNJ2oMHhpnAHFcqAKvPCsAbE2NXbx1P+KnfRL44mKUeTET9aKxa4Dyr3xu1c6v3IIs/HcTcVIppu44Locf3S7V4lzCRdE0Qc665k1l0rtgmXh1AY7ZzhsAUvntSa22s0LnBMi4AGA1Sm0T+D2VqvJMFZCqOi/gR1p4zXbab0QBbN3UegLg6qIYPXjXPTPzpHdN0p/85CftU7/p27fTzuKV0LJIculOO9mLpLtJrAYdztNIIVhJ60rFz6l1agRwNuEUro8rtTmu9DgvVQbnsIDDWBalrvCzqktfwFms4S7UAAshhZa+Z6epPzLinkNyIEubbx9700fe8Wv/R81ozMSTPl+tfXB79ciPVVlej8djNYEaEFcMs9rff2ysNkeVKrDqeEFirCb+qcpa52D3CdQqA1pZWekcnEOcRDxUkNSUlcNPX04ADDzlEr83iLlQ8pFuWO4KaZA8KHSRjdV489gn/uZNv/AqNcMxM0+aSOAlP/+WD5U6uby/sKAHc3MqRS2s1+voxbmuP7R3oPbMpXqum1JyFhbK+Qy8MwLnbI5LtTYs1SQvdVaAqEnNcgBSMN+QWlHzE4Cw3NssfTCK8z8lgCnzkR4M5tXB8861Lhu+4ANv/Nmb1IzGzDzpX3rbLVdfeOmll6+uD/X68TW9ubbBj0eeWxiofq+njxyb83ODngdh6ySSoil1qsBT1gWs2oTUCgRbZKxaBBIkCHxTEjDI8eQ5wrcRb1siUCj6Jz5LOl2/9+BBv2//2RrXMnUnvgK38/UF0Mt/720LSW/xqn4n0cvLi6q+cMXnMOHgBFITrHClJpubeu3ocd9u/6DdiNAWeM6W4ihE5vCMXQ0wGk+gQKV8VeUUhGrK9YQtuJw+jDt93xnEMO+J7vR6amFpWfX7fZXEqWpMeZGa4ZgJQIN95+yxrrpkgJpXr9vR3TSBpBh10Vl91UliriRzOOHlfzmAFSKz7seI/IeQmGFeoQpRqjHAJN+ICDrPcw1K89k4o+YnZEUo1wPAK7JouebWZMQqSZqirJagipTAwoPDyvHMpIfGTADS6w+O/FlPPgqpOKRcwvFChDTEYi/2XXiJccRP6eTnr9F2hEYlSraCeJ8hzzOpazXOGzUqYPKzUo8INHDP5jDTSSf1KTgoh7nPxhT0N6hYUMcIFzVkKzqFceCuMtv+zPbmxu+qGY5dm3kaH/ngu/NvfP73Nibtf09oCtM1JcqgEQv9GGUuQ9uzuTbUPpco4gc38ZOmeScOOYvk/wwnlR5mJSxfpsejXI1hDXP8ZOcwzxCRWNozprgkbyKU+iP4QHARVo9VulNe/uE3vnpXj2j/2jEzkp5f/4c/OO7ibxksLb2k3+vTA4v8CL7Ll45sq8Vuopb6KdIg5FFzIYM3DpbQuQlir7VxqbdGOVkzPZ6UHHLk4wxuQOGLSa6rqg5cJPt4oliDrMmVGHM9qDfo+30HD6aDXnINbuW/qRmOmZl5Gq/6nXf8yFaZ/BnlwnpzfdXt91R/MNBpGtFjvlQSSbqDPkuhSEXxGFDK4RCWSKWWSKmW8IVgoWDJYLVg5jMEumWWI0s7AuGDtGuqXNSIvQYqSXu+C3KeW5zTC3NzlBMY3/CrV9Ejbr7+EmY0llfOvWYJRUFwi8qx8llW+cloDDWAaU87Ko4jL/tILac9KpjqChNGBK+IYGnbZMNlmwrmv+BmUFKhzvKiV8tLcAvwPZBzU1a8zZvqaHEMa5bEpGqwgHXXh0cqzGrMEiAilEvm5zuq28VrZa8/sNRTZy+mqkvAhGYGImdyEgsAgzwP3IGaI3t40AjeQ2QPT3oEvyiHezAajxFj1SqbTFQ2nnh6ap6jhD51dxjHvUDdWB67jFTtJ2eZbqUxS4AogDwKH/D8BPfegVrtm0/VWYMO/JNoWnL3EqgiSRajaAFJK1JFoAAQPQYwdlTSM/WQMGtI/WC2kR/KyVEsNfLTkKwKPlPDHfgkOb1eV8VpBEIfZjYb/baa8ZhJLNaO8db6b0zGOVI5iK0woXuPjfX9axO1PaFGb07G63b/O+81A0mXUK2NUaGPbebqQXz2odWJP7o6UsfXEcNtbKltpDugpjpD+gNWDGlWKiU1inoje92Umjv05tGj5fDowz/3vj+8+t1qxmOmJE3jVb/zzl/sLu69utvrzXexugYZP5KgAXJC3TTmCJxSqzDryOVbPUFKlhzEkskanETSUlM0X8KsI9SgmAzlCo7Fakqg8Z4EFXEnG2Avxx9rsuLqT7zvdR9XT8CYOUA0XnzN73/j/PLZ/yPt9F8UDQZzxsTIB3H3WOhsMb6GRFHqghJfVMEAWfu6qFC5KBVlCitYMEthR5Vri8/RY0Wd523j8KpHcBOa+6rh1o986dbrblNqtrxz4nhCAKJBodMPvPK1l25v+RusiZ/SRbTd7fZ0hLDAUJcrbckODynAy1PCy1Zk4lEghCVrEJxWqJTmk5Evx9sINzLp3ICP3l9c9INu/Oefv/GNV6kneMzUzJ84gjW541uvuObXVTT3lgKqFKcZ/JaOBndw9y5AQWzFuR8Ep0ja15QgQ50LPFPDDxLpKekxO9xrHiepSuCEzg3mq3J8/HUnXu7Ea59g6v0Jxx/t98efh5rdmG7yOfHNy//Tz5ylO2e/U3fnn9ebG6j5pQW1Z3EAK5fSU5jZvFN6dTya+EkGQt4e6hHELt/e0MVoCMeQuIcAgs+TpqrXHyDPbX/rDnvvz182erLe3u6Yfc+OzZFPbfqDByd6dWnsUjiNveVlr26/Xc3Pz/P93HzzzfJkpvZJk6foDpwZQH66r0Jf/prXmH2HD/t7l5fNZV/zsbtWVvzN1yr3nVdkl3T2nf8hH6eHOoM+JtnzUWhnJAlCOoTA0TnyPMWYXkNI0AQWK4frgBQrAlTqh07hX3U60af85KEXmeXYdxCMLUZLnh4BniRIj/R6rl/XLgX4nU7H1/UeVxTWra5+1h8/ftz1ej1PgAEseRbYEwCQRqVQXw73YHTwoL4MK7SysqL37Nmj77vvPmjNuercc5X67CPW7MeHN4wzau1L4J7L/APFQ2c33fM+6E3yZPJbEvBQw10t5OMgzZFPdAneqbMx8kEZ+KgEMCXte2cOjvm/NRjfWA3XXr64PHBxjWJtvzFQOwuT7+Cp224ZNVFU+aWlTr2FEm2EsvTCwgJVCuzBgwft8ItDf9f4rgoAnfK2qNOO5v1NN1Hh28zfuK47nb2mPpBEfmvLDLvdCJFnjJg67kabMTKp6cZwrVfP7+mO1h+aq6jVZbz+dpQPV1BNfRJiroj2kCKtCt4pNMVedZnhBd4hqbEVb2+l5w0ZYyuXbVzvstU/RappkDRqPondIPLIApkmgSTFBnUn7Uqkh5Ioy4zp6BL2AAm1Dn4DpzkEf4eedii/7rrrTut/rTsjFaNyswr/MQ+9kKjHTcyhPCVbUPJoHFcbsO09m8AJ7CDLnFbbVRehRcdUeTr25hl6cODFPh58g9PpHKQIc2uEb6qS/9cna0tIUT62xebtrti4KTHRMdphYFJd9pM0AxJ5knTKXppmqYkrxGSVSpsG0lQP8LJpWjcj6xYXk2Y0GlUAa3TDGfyXfrsiaQAVr6+v455iM1lc1Eu9XqQ3NszaWhUly1E8OlKmw2Wf9Fddd0vlvXJS9LMiG9RZPVfWJQJLs2R18nRruhdggedQzoksGNnWeW7L7Ejkq3Xw3Rp8zQzoT+JOkiWxGXcARtqJi8h0S92Nqq4FOHAO+v2oRuqV1Ae01dTdbtfh3vK3vvWtE3WGY9dWjPyd17zmNdy/C7A0VgvpDazpyoppHskjqEq0UeVx4UZp5X3qxiZB2NCJbQ2j75KqqLvOFjEoI3W2SSz/v4acWXO0qTDycR0nUZlAnsA3tYkS6BHcRdQjOwjP4Fs1aQqP2vUsMiA2z2PwDnX01fXq6mpxOnzzhADUDik6K33llVfqSy+9VB8+fJjjvAMHDuijkLDlyUQ/9FAnzvePTDmJTCfPjBpvx3VywDTDLVMhnqVCIyRo58l8tHvQbto6nnfzceMK/N3peVumqVvKE9/tVg6q4weDgcPCUIMn0F2B23B6RHyyMTNHMfgVO8UHadhlnwMSptXiotrcPKzz+1f1Cy+/XMGq6NtxvHPHHQBkoI4ePWqQ3sAX6bHyj4Sz0vOvxRr3evI/vAAM3/o2e/fu9Yfx88ee/3x3yy230Fvu1a9+tf+6bME71eFP+M8gaDB4YUDqtLriCrX6hjfwe/v27fOQRr9z/OmQzjs9gdB+t/191nmgfxbja8H8l/F1OP4/Zvr6qx6psM0AAAAASUVORK5CYII=" };
  /* The cash-out's words, as design-system/cashout-flow.json had them when this code was detached from the flow (December 2026). The
     website's cash-out components are a record and are not kept in step with Figma any more: the cash out lives in Figma (page "Home -
     Cash out"), the web app (app/cashout.css, screens/cashout-ui.js) and the native app (CashoutSheet.swift), which read the flow file. */
  var FLOW = {
    "sheets": {
      "earned": {
        "eyebrow": "Well done!",
        "amount": "{amount}",
        "sub": "Earned and ready to cash out.",
        "history": true,
        "info": true,
        "primary": "Cash out",
        "secondary": "Keep playing"
      },
      "empty": {
        "eyebrow": "Oh no!",
        "amount": "{amount}",
        "sub": "Play more to earn your first reward.",
        "history": false,
        "info": true,
        "primary": "Play games",
        "secondary": "Back to home"
      },
      "pending": {
        "eyebrow": "Your stars convert in",
        "amount": "{wait}",
        "sub": null,
        "history": false,
        "info": true,
        "primary": "Play games",
        "secondary": "Back to home"
      },
      "success": {
        "eyebrow": "Cash out successful",
        "amount": "{amount}",
        "sub": "Your money is on the way.",
        "history": false,
        "info": false,
        "primary": "Done",
        "secondary": "Back to home"
      }
    },
    "cashing": "Cashing out…",
    "historyPill": "History",
    "info": "Your stars turn into rewards in **{convert}.** The more stars, the higher the reward.",
    "limit": "You’ve reached the maximum balance. Cash out to keep earning.",
    "history": {
      "title": "History",
      "back": "Back",
      "today": "Today",
      "status": {
        "paid": "Paid",
        "pending": "Pending",
        "failed": "Failed"
      },
      "entries": [
        {
          "date": "April 26",
          "status": "paid",
          "amount": 1.3
        },
        {
          "date": "April 3",
          "status": "paid",
          "amount": 0.32
        },
        {
          "date": "March 22",
          "status": "pending",
          "amount": 0.86
        },
        {
          "date": "March 14",
          "status": "failed",
          "amount": 1.12
        }
      ]
    }
  };
  function cx() { return Array.prototype.filter.call(arguments, Boolean).join(" "); }
  // a flow string with **bold** parts, as elements
  function rich(str) { return String(str).split("**").map(function (t, i) { return i % 2 ? h("b", { key: i }, t) : t; }); }

  function money(amount, currency, locale) {
    try { return new Intl.NumberFormat(locale || "en-US", { style: "currency", currency: currency || "USD" }).format(amount); }
    catch (e) { return String(amount); }
  }
  function clock(sec) {
    sec = Math.max(0, Math.floor(sec));
    var hh = Math.floor(sec / 3600), mm = Math.floor(sec % 3600 / 60), ss = sec % 60;
    var p = function (n) { return (n < 10 ? "0" : "") + n; };
    return { text: (hh ? hh + ":" + p(mm) : mm) + ":" + p(ss), spoken: [hh && hh + " hours", mm && mm + " minutes", ss + " seconds"].filter(Boolean).join(", ") };
  }
  function shortDuration(sec) { var hh = Math.floor(sec / 3600), mm = Math.floor(sec % 3600 / 60); return (hh ? hh + "h " : "") + mm + "m"; }

  // Copy text from inside a sandboxed preview frame: Clipboard API, then execCommand, then select.
  function copyText(text, el) {
    function fallback() {
      var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      if (!ok && el) { var r = document.createRange(); r.selectNodeContents(el); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }
      return ok;
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function () { return true; }, fallback);
    } catch (e) {}
    return Promise.resolve(fallback());
  }

  function Copy(props) {
    var st = React.useState(""), msg = st[0], set = st[1];
    var ref = React.useRef(null);
    function go() { copyText(props.code, ref.current).then(function (ok) { set(ok ? "Copied" : "Selected"); setTimeout(function () { set(""); }, 1400); }); }
    return h("div", { className: cx("co-code", props.inline && "co-code-inline") },
      props.label ? h("span", { className: "co-code-label" }, props.label) : null,
      /* It scrolls, so the keyboard must reach it. The role is what makes the label valid (aria-label on a bare <pre> is not); "group" rather than "region" keeps every snippet out of the landmarks list. */
      h("pre", { ref: ref, tabIndex: 0, role: "group", "aria-label": (props.label || "Code") + " snippet" }, props.code),
      h("button", { type: "button", className: "co-copy", onClick: go, "aria-label": "Copy " + (props.label || "code") }, msg || "Copy"));
  }

  function Demo(props) {
    return h("figure", { className: "co-demo" }, h("div", { className: "co-demo-stage" }, props.children), props.caption ? h("figcaption", null, props.caption) : null);
  }

  // loading: spins and stays solid (Figma's State=Loading). disabled: fades (State=Disabled). inactive: stops answering but keeps its look,
  // as the sheet's other controls do while it cashes out (Figma S3).
  function Button(props) {
    var variant = props.variant || "filled";
    return h("button", {
      type: "button",
      className: cx("co-btn", variant === "filled" && "co-btn-filled", props.fullWidth && "co-btn-full", props.className),
      disabled: props.disabled || props.loading, "aria-busy": props.loading ? "true" : undefined, "aria-disabled": props.inactive ? "true" : undefined,
      onClick: props.inactive ? undefined : props.onClick, style: props.style
    }, props.loading ? h("span", { className: "co-spinner", "aria-hidden": "true" }) : null, props.loading ? (props.loadingLabel || FLOW.cashing) : props.children);
  }

  var HERO_COPY = {
    earned: FLOW.sheets.earned, empty: FLOW.sheets.empty, success: FLOW.sheets.success,
    pending: { eyebrow: "Almost there", sub: "Your stars are being converted." }   // code only: the converting sheet shows the Countdown card
  };
  function AmountHero(props) {
    var state = HERO_COPY[props.state] ? props.state : "earned", copy = HERO_COPY[state];
    var value = props.display != null ? props.display : money(props.amount || 0, props.currency, props.locale);
    return h("section", { className: cx("co-hero", "co-hero-" + state, props.className), "aria-label": (props.eyebrow || copy.eyebrow) + " " + value },
      h("div", { className: "co-hero-eyebrow" }, props.eyebrow || copy.eyebrow),
      h("div", { className: "co-hero-amount" }, value),
      h("div", { className: "co-hero-sub" }, props.subtitle || copy.sub),
      props.children ? h("div", { className: "co-hero-slot" }, props.children) : null);
  }

  function Pill(props) {
    return h("button", { type: "button", className: cx("co-pill", props.glass && "co-pill-glass"), onClick: props.inactive ? undefined : props.onClick,
      "aria-disabled": props.inactive ? "true" : undefined },
      h("img", { src: props.icon || ASSET.history, alt: "" }), props.children || FLOW.historyPill);
  }

  function InfoRow(props) {
    var dur = shortDuration(props.secondsLeft == null ? 13500 : props.secondsLeft);
    return h("div", { className: "co-info", role: "note" },
      h("div", { className: "co-info-tile", "aria-hidden": "true" }, h("img", { src: ASSET.tip, alt: "" })),
      h("p", { className: "co-info-text" }, props.children || rich(FLOW.info.replace("{convert}", dur))));
  }

  function Countdown(props) {
    var start = props.seconds == null ? 11643 : props.seconds;
    var st = React.useState(start), left = st[0], set = st[1];
    React.useEffect(function () { set(start); }, [start]);
    React.useEffect(function () {
      if (!props.live) return;
      var id = setInterval(function () { set(function (s) { return s > 0 ? s - 1 : 0; }); }, 1000);
      return function () { clearInterval(id); };
    }, [props.live]);
    var c = clock(left), size = props.size || "large";
    var digits = c.text.split("").map(function (ch, i) { return h("span", { key: i + ch, className: /\d/.test(ch) ? "co-digit" : "co-colon" }, ch); });
    var value = h("time", { className: "co-count-value", dateTime: "PT" + left + "S", "aria-label": c.spoken }, digits);
    if (size === "card") return h("div", { className: "co-count co-count-card", role: "timer" }, h("div", { className: "co-count-caption" }, props.label || FLOW.sheets.pending.eyebrow), value);
    return h("span", { className: cx("co-count", size === "small" && "co-count-sm"), role: "timer" }, value);
  }

  function HistoryList(props) {
    return h("div", { className: "co-list", role: "list" }, (props.items || []).map(function (r, i) {
      var status = r.status || "success";
      return h("div", { key: i, className: "co-list-row", role: "listitem" },
        h("div", { className: "co-list-main" }, h("span", { className: "co-list-title" }, r.date),
          h("span", { className: "co-list-meta is-" + status }, FLOW.history.status[status === "success" ? "paid" : status])),
        h("span", { className: "co-list-amount" }, money(r.amount, r.currency || props.currency, props.locale)));
    }));
  }

  // the History's header: Back on the left, the title in the middle
  function HistoryHeader(props) {
    return h("div", { className: "co-hh" },
      h("button", { type: "button", className: "co-back", onClick: props.onBack }, props.back || FLOW.history.back),
      h("h2", { className: "co-hh-title" }, props.children || FLOW.history.title));
  }

  // the sheet behind the History pill: HistoryHeader over HistoryList. paid puts the payout just made on top, still pending.
  function HistorySheet(props) {
    var items = props.items || FLOW.history.entries.map(function (e) { return { date: e.date, status: e.status === "paid" ? "success" : e.status, amount: e.amount }; });
    if (props.paid) items = [{ date: FLOW.history.today, status: "pending", amount: props.paid }].concat(items);
    return h("div", { className: "co-sheet", role: "dialog", "aria-label": FLOW.history.title },
      h("div", { className: "co-grabber", "aria-hidden": "true" }),
      h(HistoryHeader, { onBack: props.onBack }),
      h(HistoryList, { items: items, currency: props.currency, locale: props.locale }));
  }

  function StatTile(props) {
    return h("div", { className: "co-stat" },
      props.icon ? h("img", { src: props.icon === "star" ? ASSET.star : props.icon, alt: "" }) : null,
      h("div", null, h("div", { className: "co-stat-label" }, props.label), h("div", { className: "co-stat-value" }, props.value)));
  }

  var ICON_ALERT = h("svg", { viewBox: "0 0 20 20", fill: "none", "aria-hidden": "true" },
    h("circle", { cx: 10, cy: 10, r: 8.25, stroke: "currentColor", strokeWidth: 1.5 }),
    h("path", { d: "M10 5.5v5.5", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round" }),
    h("circle", { cx: 10, cy: 14, r: 1.1, fill: "currentColor" }));
  function InlineMessage(props) {
    var tone = props.tone || "danger";
    return h("div", { className: "co-msg co-msg-" + tone, role: tone === "danger" ? "alert" : "status" }, ICON_ALERT, h("span", null, props.children));
  }

  function tabIcon(name) {
    var p = { stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" };
    var parts = {
      home: [h("path", Object.assign({ key: 1, d: "M4 10.5 12 4l8 6.5V20h-5v-5h-6v5H4z" }, p))],
      cashout: [h("rect", Object.assign({ key: 1, x: 3, y: 6, width: 18, height: 12, rx: 2.5 }, p)), h("circle", Object.assign({ key: 2, cx: 12, cy: 12, r: 2.5 }, p))],
      history: [h("circle", Object.assign({ key: 1, cx: 12, cy: 12, r: 8.5 }, p)), h("path", Object.assign({ key: 2, d: "M12 7.5V12l3 2" }, p))],
      profile: [h("circle", Object.assign({ key: 1, cx: 12, cy: 8.5, r: 3.5 }, p)), h("path", Object.assign({ key: 2, d: "M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" }, p))]
    };
    return h("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, parts[name]);
  }
  function TabBar(props) {
    var tabs = props.tabs || [{ id: "home", label: "Home" }, { id: "cashout", label: "Cash out" }, { id: "history", label: "History" }, { id: "profile", label: "Profile" }];
    var st = React.useState(props.selected || "home"), sel = st[0], set = st[1];
    React.useEffect(function () { if (props.selected) set(props.selected); }, [props.selected]);
    return h("nav", { className: "co-tabbar", role: "tablist" }, tabs.map(function (t) {
      return h("button", { key: t.id, type: "button", role: "tab", className: "co-tab", "aria-selected": sel === t.id ? "true" : "false", onClick: function () { set(t.id); if (props.onSelect) props.onSelect(t.id); } }, tabIcon(t.id), t.label);
    }));
  }

  // The cash-out sheet, as Figma's CashoutSheet set draws it: Earned, Pending (the Countdown card), Empty and Success. loading is Cashing
  // out (S3) and limitReached At the cap (S2), both on Earned.
  function CashoutSheet(props) {
    var state = FLOW.sheets[props.state] ? props.state : "earned", sheet = FLOW.sheets[state], busy = !!props.loading;
    return h("div", { className: "co-sheet", role: "dialog", "aria-label": "Cash out" },
      h("div", { className: "co-grabber", "aria-hidden": "true" }),
      state === "pending" ? h(Countdown, { size: "card", seconds: props.seconds, live: props.live, label: sheet.eyebrow })
        : h(AmountHero, { state: state, amount: props.amount, currency: props.currency, locale: props.locale },
            sheet.history ? h(Pill, { glass: true, inactive: busy, onClick: props.onHistory }) : null),
      sheet.info ? h(InfoRow, { secondsLeft: props.secondsLeft }) : null,
      props.limitReached ? h(InlineMessage, null, FLOW.limit) : null,
      h("div", { className: "co-sheet-actions" },
        h(Button, { fullWidth: true, loading: busy, onClick: props.onPrimary }, sheet.primary),
        h(Button, { variant: "plain", inactive: busy, onClick: props.onSecondary }, sheet.secondary)));
  }

  window.Cashout = Object.assign(window.Cashout || {}, {
    Button: Button, AmountHero: AmountHero, Pill: Pill, InfoRow: InfoRow, Countdown: Countdown,
    HistoryList: HistoryList, HistoryHeader: HistoryHeader, HistorySheet: HistorySheet, StatTile: StatTile, InlineMessage: InlineMessage, TabBar: TabBar, CashoutSheet: CashoutSheet,
    Copy: Copy, Demo: Demo, format: { money: money, clock: clock }, assets: ASSET
  });
})();
