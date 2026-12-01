import { wowheadTalentCalc } from "./talents";

const talents = (...pairs: [number, number][]) =>
  pairs.map(([id, rank]) => ({ id, rank }));

test("writes each tree's ranks in Wowhead's order, without trailing zeros", () => {
  const specializations = [
    {
      name: "Arms",
      points: 19,
      talents: talents([127, 3], [130, 2], [641, 5], [121, 3], [137, 1], [131, 1], [662, 2]),
    },
    {
      name: "Fury",
      points: 33,
      talents: talents(
        [157, 5], [159, 5], [154, 5], [1581, 5], [155, 5],
        [165, 1], [156, 5], [167, 1], [1542, 2]
      ),
    },
  ];

  expect(wowheadTalentCalc("Warrior", specializations)).toBe(
    "https://www.wowhead.com/classic/en/talent-calc/embed/warrior/02305011302-05050005525010051"
  );
});

test("leaves the first trees empty when only the last has points", () => {
  const specializations = [
    {
      name: "Frost",
      points: 20,
      talents: talents([1649, 3], [70, 2], [65, 3], [62, 2], [63, 3], [69, 1], [61, 1], [741, 2]),
    },
  ];

  expect(wowheadTalentCalc("Mage", specializations)).toBe(
    "https://www.wowhead.com/classic/en/talent-calc/embed/mage/--20300231132"
  );
});

test("can't write a talent that isn't in the class's trees", () => {
  const specializations = [{ name: "Frost", points: 3, talents: talents([127, 3]) }];

  expect(wowheadTalentCalc("Mage", specializations)).toBeNull();
});
