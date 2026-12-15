# Car Widget

![Sizes](https://img.shields.io/badge/Sizes-Small%20·%20Medium%20·%20Large%20·%20Lock%20Screen-FF453A)
![Setup](https://img.shields.io/badge/Setup-edit%20one%20block-30D158)

A dashboard card for your car: brand, model and year, the mileage as the big number, fuel type and whether it's locked. The large size adds a photo.

> **The values are typed in by you.** This widget doesn't connect to your car or to Toyota's app. It shows whatever you put in the `CAR` block, so it's a good starting point if you want to hook it up to a real car API later.

## Setup

1. Install [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (iOS 17 or later).
2. In Scriptable, tap **+**, paste in [`MyToyota.js`](./MyToyota.js) and name it `Car`.
3. Edit the `CAR` block at the top (see below) and tap **Done**.
4. Long-press your Home Screen → **Edit → Add Widget → Scriptable**, any size, then **Edit Widget** and set **Script** to `Car`.

## The `CAR` block

```js
const CAR = {
  brand: "Toyota",
  model: "Corolla",
  year: 2020,
  mileage: 23456,
  unit: "mi",          // "mi" or "km"
  fuel: "Gasoline",
  status: "Locked",    // "Locked" or "Unlocked"
  imageURL: "https://…/your-car.png",
};
```

- `status` switches the lock symbol between locked and open.
- `imageURL` is the photo on the large widget. Any direct image link works; a PNG with a transparent background looks best. If it can't load, the card simply has no photo.

## What each size shows

- **Small:** brand, model and year, mileage, status and fuel.
- **Medium:** the same, with fuel and status in a column on the right.
- **Large:** adds the photo and a row with year, fuel and status.
- **Lock Screen:** circular is the lock symbol; rectangular shows the car, mileage and status; inline is `Corolla · 23,456 mi · Locked`.

## License

MIT. Made by [@rushhiii](https://github.com/rushhiii).
