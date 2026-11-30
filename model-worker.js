/* Builds the OHTO sculpture off the main thread so the page stays responsive. */
self.window = self;
if (typeof THREE === 'undefined') importScripts('assets/vendor/three.min.js', 'ohto-model.js');
const attributes = window.createOhtoSculpture(THREE).geometry.attributes, data = {}, buffers = [];
for (const [name, attribute] of Object.entries(attributes)) {
  data[name] = { array: attribute.array, itemSize: attribute.itemSize };
  buffers.push(attribute.array.buffer);
}
postMessage(data, buffers);
