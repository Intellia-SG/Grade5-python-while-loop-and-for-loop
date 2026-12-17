export const SIMULATION_STATIONS = [
  {
    key: 'cupcake_collector',
    title: 'Station 1: 5-Cupcake Collector',
    subtitle: 'Watch Byte collect a fixed number of cupcakes with range(target)',
    codeLines: [
      'target = 5',
      'for turn in range(1, target + 1):',
      '    collect_cupcake(turn)',
      '    print("Collected:", turn, "of", target)',
      'print("Basket complete!")',
    ],
    defaultTarget: 5,
    minTarget: 3,
    maxTarget: 7,
  },
  {
    key: 'box_packer',
    title: 'Station 2: Flavor Box Packer',
    subtitle: 'See how a for loop visits every cupcake flavor in a fixed list',
    codeLines: [
      'box = ["Berry", "Choco", "Vanilla", "Lemon"]',
      'packed = 0',
      'for flavor in box:',
      '    packed = packed + 1',
      '    print("Box slot", packed, ":", flavor)',
      'print("Box sealed with", packed, "cupcakes!")',
    ],
    flavors: ['Berry', 'Choco', 'Vanilla', 'Lemon'],
  },
  {
    key: 'delivery_counter',
    title: 'Station 3: 3-Customer Delivery Cart',
    subtitle: 'Trace a for loop delivering 2 cupcakes on each of 3 fixed stops',
    codeLines: [
      'total_delivered = 0',
      'for stop in range(1, 4):',
      '    total_delivered = total_delivered + 2',
      '    print("Stop", stop, "-> delivered:", total_delivered)',
      'print("All 3 stops finished!")',
    ],
    stops: 3,
  },
];

export const WORKSHOP_PROJECTS = [
  {
    id: 'label_printer',
    number: 1,
    title: 'Cupcake Number Label Printer',
    icon: '🏷️',
    badge: 'Range Loop App',
    problem:
      'Byte needs printed number stickers from #1 up to a chosen batch size (like 4 or 6 cupcakes) so every cupcake gets its own tag!',
    pythonCode: `batch_size = 5\n\nfor num in range(1, batch_size + 1):\n    print("Sticker #" + str(num) + ": Fresh Cupcake!")\n\nprint("All stickers printed!")`,
    loopHighlight: 'for num in range(1, batch_size + 1): runs once for each sticker and stops cleanly at batch_size.',
    steps: [
      'Choose how many cupcakes are in the batch (for example, 5).',
      'The for loop starts at sticker 1 and advances automatically up to batch_size.',
      'Once the final sticker prints, the loop finishes automatically.',
    ],
    challenges: [
      'Set the batch size to 5 and print all 5 stickers.',
      'Try batch size 3 and check what the last sticker number is.',
      'Notice you only clicked Print once—the loop ran all turns!',
    ],
  },
  {
    id: 'party_packager',
    number: 2,
    title: 'Party Box Flavor Packager',
    icon: '🎁',
    badge: 'List Loop App',
    problem:
      'Customers pick a fixed set of 4 cupcake flavors for a birthday box. Byte uses a for loop to pack each flavor in order and compute the price!',
    pythonCode: `flavors = ["Berry", "Choco", "Vanilla", "Mint"]\ncost = 0\n\nfor item in flavors:\n    cost += 2\n    print("Packed:", item, "($2)")\n\nprint("Box Total: $" + str(cost))`,
    loopHighlight: 'for item in flavors: visits every cupcake in the box list, one turn per flavor.',
    steps: [
      'Pick 3, 4, or 5 cupcake flavors into the party box tray.',
      'Start the Packager to step through the list one flavor per turn.',
      'Notice the loop stops as soon as the final flavor in the list is packed.',
    ],
    challenges: [
      'Pack a 4-cupcake box and check the $8 total ($2 per cupcake).',
      'Compare packing 3 cupcakes vs 5 cupcakes with the exact same loop!',
    ],
  },
  {
    id: 'tray_multiplier',
    number: 3,
    title: 'Bakery Tray Counter',
    icon: '🧁',
    badge: 'Counting Loop App',
    problem:
      'Each oven tray holds 3 cupcakes. How many cupcakes will Byte bake across a fixed number of trays (1 to 6 trays)?',
    pythonCode: `trays = 4\ntotal = 0\n\nfor tray_num in range(1, trays + 1):\n    total += 3\n    print("After Tray", tray_num, "->", total, "cupcakes")\n\nprint("Oven job done!")`,
    loopHighlight: 'for tray_num in range(1, trays + 1): adds 3 cupcakes per tray for the exact number of trays.',
    steps: [
      'Pick how many trays to bake (for example, 4 trays).',
      'Watch the for loop run 1 turn per tray, adding +3 cupcakes each turn.',
      'Check how predictable the final count is: trays × 3!',
    ],
    challenges: [
      'Run the counter for 4 trays and verify the total reaches 12 cupcakes.',
      'Run it for 5 trays and verify it finishes at 15 cupcakes!',
    ],
  },
];
