/* Everything you may want to change lives here. */
window.GIFT = {
  theme: 'sunset',                        // the theme the page opens with
  themes: [                               // the choices in the theme menu, in order
    { id: 'sunset',  name: 'Sunset',  dot: 'linear-gradient(#3a1a4c,#a83a4c 55%,#ffb765)' },
    { id: 'night',   name: 'Night',   dot: 'radial-gradient(circle at 34% 36%,#f3d59c 0 22%,#101a4b 26%)' },
    { id: 'blossom', name: 'Blossom', dot: 'radial-gradient(circle,#e9b25c 0 16%,#ef8fab 20% 52%,#ffdfe2 58%)' }
  ],
  name: 'Jennyvera',                      // the name shown on every page and on the voucher
  video: 'assets/chapter-2.mp4',          // your Chapter 2 video
  preview: false,                         // true shows the chapter menu and the Reset button
  gifts: [
    { id: 'osmo',   name: 'DJI Osmo Pocket 4P',              text: 'For every beautiful memory we have yet to make.', img: 'assets/img/gift-osmo.jpg', alt: 'White and black DJI Osmo Pocket 4P cameras side by side' },
    { id: 'flight', name: 'Flight Ticket for Our Next Trip', text: 'Our next adventure is waiting, my love.',         img: 'assets/img/gift-flight.jpg',   alt: 'An airplane wing above the clouds at sunset, seen from the window' },
    { id: 'taobao', name: '30-mins Taobao Shopping Spree',   text: 'A little shopping happiness, just for you.', terms: '*T&C apply: within a pre-set budget.',      img: 'assets/img/gift-shop.jpg',     alt: 'Hands lifting a bunch of colorful shopping bags' }
  ]
};
