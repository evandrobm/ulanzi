import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __commonJS = (cb, mod) => function __require2() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/ws/lib/constants.js
var require_constants = __commonJS({
  "node_modules/ws/lib/constants.js"(exports, module) {
    "use strict";
    var BINARY_TYPES = ["nodebuffer", "arraybuffer", "fragments"];
    var hasBlob = typeof Blob !== "undefined";
    if (hasBlob) BINARY_TYPES.push("blob");
    module.exports = {
      BINARY_TYPES,
      CLOSE_TIMEOUT: 3e4,
      EMPTY_BUFFER: Buffer.alloc(0),
      GUID: "258EAFA5-E914-47DA-95CA-C5AB0DC85B11",
      hasBlob,
      kForOnEventAttribute: Symbol("kIsForOnEventAttribute"),
      kListener: Symbol("kListener"),
      kStatusCode: Symbol("status-code"),
      kWebSocket: Symbol("websocket"),
      NOOP: () => {
      }
    };
  }
});

// node_modules/ws/lib/buffer-util.js
var require_buffer_util = __commonJS({
  "node_modules/ws/lib/buffer-util.js"(exports, module) {
    "use strict";
    var { websocketMask, websocketUnmask } = __require("http");
    var {
      types: { isAnyArrayBuffer }
    } = __require("util");
    var { EMPTY_BUFFER } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    function concat(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) return list[0];
      const target = Buffer.allocUnsafe(totalLength);
      let offset = 0;
      for (let i = 0; i < list.length; i++) {
        const buf = list[i];
        target.set(buf, offset);
        offset += buf.length;
      }
      if (offset < totalLength) {
        return new FastBuffer(target.buffer, target.byteOffset, offset);
      }
      return target;
    }
    function _mask(source, mask, output, offset, length) {
      for (let i = 0; i < length; i++) {
        output[offset + i] = source[i] ^ mask[i & 3];
      }
    }
    function _unmask(buffer, mask) {
      for (let i = 0; i < buffer.length; i++) {
        buffer[i] ^= mask[i & 3];
      }
    }
    function toArrayBuffer(buf) {
      if (buf.length === buf.buffer.byteLength) {
        return buf.buffer;
      }
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
    }
    function toBuffer(data) {
      toBuffer.readOnly = true;
      if (Buffer.isBuffer(data)) return data;
      let buf;
      if (isAnyArrayBuffer(data)) {
        buf = new FastBuffer(data);
      } else if (ArrayBuffer.isView(data)) {
        buf = new FastBuffer(data.buffer, data.byteOffset, data.byteLength);
      } else {
        buf = Buffer.from(data);
        toBuffer.readOnly = false;
      }
      return buf;
    }
    module.exports = {
      concat,
      mask: _mask,
      toArrayBuffer,
      toBuffer,
      unmask: _unmask
    };
    if (websocketMask) {
      module.exports.mask = function(source, mask, output, offset, length) {
        if (length < 24) _mask(source, mask, output, offset, length);
        else websocketMask(source, mask, output, offset, length);
      };
      module.exports.unmask = function(buffer, mask) {
        if (buffer.length < 24) _unmask(buffer, mask);
        else websocketUnmask(buffer, mask);
      };
    } else if (!process.env.WS_NO_BUFFER_UTIL) {
      try {
        const bufferUtil = __require("bufferutil");
        module.exports.mask = function(source, mask, output, offset, length) {
          if (length < 48) _mask(source, mask, output, offset, length);
          else bufferUtil.mask(source, mask, output, offset, length);
        };
        module.exports.unmask = function(buffer, mask) {
          if (buffer.length < 32) _unmask(buffer, mask);
          else bufferUtil.unmask(buffer, mask);
        };
      } catch (e) {
      }
    }
  }
});

// node_modules/ws/lib/limiter.js
var require_limiter = __commonJS({
  "node_modules/ws/lib/limiter.js"(exports, module) {
    "use strict";
    var kDone = Symbol("kDone");
    var kRun = Symbol("kRun");
    var Limiter = class {
      /**
       * Creates a new `Limiter`.
       *
       * @param {Number} [concurrency=Infinity] The maximum number of jobs allowed
       *     to run concurrently
       */
      constructor(concurrency) {
        this[kDone] = () => {
          this.pending--;
          this[kRun]();
        };
        this.concurrency = concurrency || Infinity;
        this.jobs = [];
        this.pending = 0;
      }
      /**
       * Adds a job to the queue.
       *
       * @param {Function} job The job to run
       * @public
       */
      add(job) {
        this.jobs.push(job);
        this[kRun]();
      }
      /**
       * Removes a job from the queue and runs it if possible.
       *
       * @private
       */
      [kRun]() {
        if (this.pending === this.concurrency) return;
        if (this.jobs.length) {
          const job = this.jobs.shift();
          this.pending++;
          job(this[kDone]);
        }
      }
    };
    module.exports = Limiter;
  }
});

// node_modules/ws/lib/permessage-deflate.js
var require_permessage_deflate = __commonJS({
  "node_modules/ws/lib/permessage-deflate.js"(exports, module) {
    "use strict";
    var zlib = __require("zlib");
    var bufferUtil = require_buffer_util();
    var Limiter = require_limiter();
    var { kStatusCode } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    var TRAILER = Buffer.from([0, 0, 255, 255]);
    var kPerMessageDeflate = Symbol("permessage-deflate");
    var kTotalLength = Symbol("total-length");
    var kCallback = Symbol("callback");
    var kBuffers = Symbol("buffers");
    var kError = Symbol("error");
    var windowBitsRegex = /^(?:[89]|1[0-5])$/;
    var zlibLimiter;
    var PerMessageDeflate2 = class {
      /**
       * Creates a PerMessageDeflate instance.
       *
       * @param {Object} [options] Configuration options
       * @param {(Boolean|Number)} [options.clientMaxWindowBits] Advertise support
       *     for, or request, a custom client window size
       * @param {Boolean} [options.clientNoContextTakeover=false] Advertise/
       *     acknowledge disabling of client context takeover
       * @param {Number} [options.concurrencyLimit=10] The number of concurrent
       *     calls to zlib
       * @param {Boolean} [options.isServer=false] Create the instance in either
       *     server or client mode
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {(Boolean|Number)} [options.serverMaxWindowBits] Request/confirm the
       *     use of a custom server window size
       * @param {Boolean} [options.serverNoContextTakeover=false] Request/accept
       *     disabling of server context takeover
       * @param {Number} [options.threshold=1024] Size (in bytes) below which
       *     messages should not be compressed if context takeover is disabled
       * @param {Object} [options.zlibDeflateOptions] Options to pass to zlib on
       *     deflate
       * @param {Object} [options.zlibInflateOptions] Options to pass to zlib on
       *     inflate
       */
      constructor(options) {
        this._options = options || {};
        this._threshold = this._options.threshold !== void 0 ? this._options.threshold : 1024;
        this._maxPayload = this._options.maxPayload | 0;
        this._isServer = !!this._options.isServer;
        this._deflate = null;
        this._inflate = null;
        this.params = null;
        if (!zlibLimiter) {
          const concurrency = this._options.concurrencyLimit !== void 0 ? this._options.concurrencyLimit : 10;
          zlibLimiter = new Limiter(concurrency);
        }
      }
      /**
       * @type {String}
       */
      static get extensionName() {
        return "permessage-deflate";
      }
      /**
       * Create an extension negotiation offer.
       *
       * @return {Object} Extension parameters
       * @public
       */
      offer() {
        const params = {};
        if (this._options.serverNoContextTakeover) {
          params.server_no_context_takeover = true;
        }
        if (this._options.clientNoContextTakeover) {
          params.client_no_context_takeover = true;
        }
        if (this._options.serverMaxWindowBits) {
          params.server_max_window_bits = this._options.serverMaxWindowBits;
        }
        if (this._options.clientMaxWindowBits) {
          params.client_max_window_bits = this._options.clientMaxWindowBits;
        } else if (this._options.clientMaxWindowBits == null) {
          params.client_max_window_bits = true;
        }
        return params;
      }
      /**
       * Accept an extension negotiation offer/response.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Object} Accepted configuration
       * @public
       */
      accept(configurations) {
        configurations = this.normalizeParams(configurations);
        this.params = this._isServer ? this.acceptAsServer(configurations) : this.acceptAsClient(configurations);
        return this.params;
      }
      /**
       * Releases all resources used by the extension.
       *
       * @public
       */
      cleanup() {
        if (this._inflate) {
          this._inflate.close();
          this._inflate = null;
        }
        if (this._deflate) {
          const callback = this._deflate[kCallback];
          this._deflate.close();
          this._deflate = null;
          if (callback) {
            callback(
              new Error(
                "The deflate stream was closed while data was being processed"
              )
            );
          }
        }
      }
      /**
       *  Accept an extension negotiation offer.
       *
       * @param {Array} offers The extension negotiation offers
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsServer(offers) {
        const opts = this._options;
        const accepted = offers.find((params) => {
          if (opts.serverNoContextTakeover === false && params.server_no_context_takeover || params.server_max_window_bits && (opts.serverMaxWindowBits === false || typeof opts.serverMaxWindowBits === "number" && opts.serverMaxWindowBits > params.server_max_window_bits) || typeof opts.clientMaxWindowBits === "number" && (typeof params.client_max_window_bits === "number" ? opts.clientMaxWindowBits > params.client_max_window_bits : !params.client_max_window_bits)) {
            return false;
          }
          return true;
        });
        if (!accepted) {
          throw new Error("None of the extension offers can be accepted");
        }
        if (opts.serverNoContextTakeover) {
          accepted.server_no_context_takeover = true;
        }
        if (opts.clientNoContextTakeover) {
          accepted.client_no_context_takeover = true;
        }
        if (typeof opts.serverMaxWindowBits === "number") {
          accepted.server_max_window_bits = opts.serverMaxWindowBits;
        }
        if (typeof opts.clientMaxWindowBits === "number") {
          accepted.client_max_window_bits = opts.clientMaxWindowBits;
        } else if (accepted.client_max_window_bits === true || opts.clientMaxWindowBits === false) {
          delete accepted.client_max_window_bits;
        }
        return accepted;
      }
      /**
       * Accept the extension negotiation response.
       *
       * @param {Array} response The extension negotiation response
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsClient(response) {
        const params = response[0];
        if (this._options.clientNoContextTakeover === false && params.client_no_context_takeover) {
          throw new Error('Unexpected parameter "client_no_context_takeover"');
        }
        if (!params.client_max_window_bits) {
          if (typeof this._options.clientMaxWindowBits === "number") {
            params.client_max_window_bits = this._options.clientMaxWindowBits;
          }
        } else if (this._options.clientMaxWindowBits === false || typeof this._options.clientMaxWindowBits === "number" && params.client_max_window_bits > this._options.clientMaxWindowBits) {
          throw new Error(
            'Unexpected or invalid parameter "client_max_window_bits"'
          );
        }
        return params;
      }
      /**
       * Normalize parameters.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Array} The offers/response with normalized parameters
       * @private
       */
      normalizeParams(configurations) {
        configurations.forEach((params) => {
          Object.keys(params).forEach((key) => {
            let value = params[key];
            if (value.length > 1) {
              throw new Error(`Parameter "${key}" must have only a single value`);
            }
            value = value[0];
            if (key === "client_max_window_bits") {
              if (value !== true) {
                if (!windowBitsRegex.test(value)) {
                  throw new TypeError(
                    `Invalid value for parameter "${key}": ${value}`
                  );
                }
                value = +value;
              } else if (!this._isServer) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else if (key === "server_max_window_bits") {
              if (!windowBitsRegex.test(value)) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
              value = +value;
            } else if (key === "client_no_context_takeover" || key === "server_no_context_takeover") {
              if (value !== true) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else {
              throw new Error(`Unknown parameter "${key}"`);
            }
            params[key] = value;
          });
        });
        return configurations;
      }
      /**
       * Decompress data. Concurrency limited.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      decompress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._decompress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Compress data. Concurrency limited.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      compress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._compress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Decompress data.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _decompress(data, fin, callback) {
        const endpoint = this._isServer ? "client" : "server";
        if (!this._inflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._inflate = zlib.createInflateRaw({
            ...this._options.zlibInflateOptions,
            windowBits
          });
          this._inflate[kPerMessageDeflate] = this;
          this._inflate[kTotalLength] = 0;
          this._inflate[kBuffers] = [];
          this._inflate.on("error", inflateOnError);
          this._inflate.on("data", inflateOnData);
        }
        this._inflate[kCallback] = callback;
        this._inflate.write(data);
        if (fin) this._inflate.write(TRAILER);
        this._inflate.flush(() => {
          const err = this._inflate[kError];
          if (err) {
            this._inflate.close();
            this._inflate = null;
            callback(err);
            return;
          }
          const data2 = bufferUtil.concat(
            this._inflate[kBuffers],
            this._inflate[kTotalLength]
          );
          if (this._inflate._readableState.endEmitted) {
            this._inflate.close();
            this._inflate = null;
          } else {
            this._inflate[kTotalLength] = 0;
            this._inflate[kBuffers] = [];
            if (fin && this.params[`${endpoint}_no_context_takeover`]) {
              this._inflate.reset();
            }
          }
          callback(null, data2);
        });
      }
      /**
       * Compress data.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _compress(data, fin, callback) {
        const endpoint = this._isServer ? "server" : "client";
        if (!this._deflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._deflate = zlib.createDeflateRaw({
            ...this._options.zlibDeflateOptions,
            windowBits
          });
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          this._deflate.on("data", deflateOnData);
        }
        this._deflate[kCallback] = callback;
        this._deflate.write(data);
        this._deflate.flush(zlib.Z_SYNC_FLUSH, () => {
          if (!this._deflate) {
            return;
          }
          let data2 = bufferUtil.concat(
            this._deflate[kBuffers],
            this._deflate[kTotalLength]
          );
          if (fin) {
            data2 = new FastBuffer(data2.buffer, data2.byteOffset, data2.length - 4);
          }
          this._deflate[kCallback] = null;
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          if (fin && this.params[`${endpoint}_no_context_takeover`]) {
            this._deflate.reset();
          }
          callback(null, data2);
        });
      }
    };
    module.exports = PerMessageDeflate2;
    function deflateOnData(chunk) {
      this[kBuffers].push(chunk);
      this[kTotalLength] += chunk.length;
    }
    function inflateOnData(chunk) {
      this[kTotalLength] += chunk.length;
      if (this[kPerMessageDeflate]._maxPayload < 1 || this[kTotalLength] <= this[kPerMessageDeflate]._maxPayload) {
        this[kBuffers].push(chunk);
        return;
      }
      this[kError] = new RangeError("Max payload size exceeded");
      this[kError].code = "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH";
      this[kError][kStatusCode] = 1009;
      this.removeListener("data", inflateOnData);
      this.reset();
    }
    function inflateOnError(err) {
      this[kPerMessageDeflate]._inflate = null;
      if (this[kError]) {
        this[kCallback](this[kError]);
        return;
      }
      err[kStatusCode] = 1007;
      this[kCallback](err);
    }
  }
});

// node_modules/ws/lib/validation.js
var require_validation = __commonJS({
  "node_modules/ws/lib/validation.js"(exports, module) {
    "use strict";
    var { isUtf8 } = __require("buffer");
    var { hasBlob } = require_constants();
    var tokenChars = [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 0 - 15
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 16 - 31
      0,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      1,
      1,
      0,
      1,
      1,
      0,
      // 32 - 47
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      // 48 - 63
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 64 - 79
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      1,
      1,
      // 80 - 95
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 96 - 111
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      1,
      0,
      1,
      0
      // 112 - 127
    ];
    function isValidStatusCode(code) {
      return code >= 1e3 && code <= 1014 && code !== 1004 && code !== 1005 && code !== 1006 || code >= 3e3 && code <= 4999;
    }
    function _isValidUTF8(buf) {
      const len = buf.length;
      let i = 0;
      while (i < len) {
        if ((buf[i] & 128) === 0) {
          i++;
        } else if ((buf[i] & 224) === 192) {
          if (i + 1 === len || (buf[i + 1] & 192) !== 128 || (buf[i] & 254) === 192) {
            return false;
          }
          i += 2;
        } else if ((buf[i] & 240) === 224) {
          if (i + 2 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || buf[i] === 224 && (buf[i + 1] & 224) === 128 || // Overlong
          buf[i] === 237 && (buf[i + 1] & 224) === 160) {
            return false;
          }
          i += 3;
        } else if ((buf[i] & 248) === 240) {
          if (i + 3 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || (buf[i + 3] & 192) !== 128 || buf[i] === 240 && (buf[i + 1] & 240) === 128 || // Overlong
          buf[i] === 244 && buf[i + 1] > 143 || buf[i] > 244) {
            return false;
          }
          i += 4;
        } else {
          return false;
        }
      }
      return true;
    }
    function isBlob(value) {
      return hasBlob && typeof value === "object" && typeof value.arrayBuffer === "function" && typeof value.type === "string" && typeof value.stream === "function" && (value[Symbol.toStringTag] === "Blob" || value[Symbol.toStringTag] === "File");
    }
    module.exports = {
      isBlob,
      isValidStatusCode,
      isValidUTF8: _isValidUTF8,
      tokenChars
    };
    if (isUtf8) {
      module.exports.isValidUTF8 = function(buf) {
        return buf.length < 24 ? _isValidUTF8(buf) : isUtf8(buf);
      };
    } else if (!process.env.WS_NO_UTF_8_VALIDATE) {
      try {
        const isValidUTF8 = __require("utf-8-validate");
        module.exports.isValidUTF8 = function(buf) {
          return buf.length < 32 ? _isValidUTF8(buf) : isValidUTF8(buf);
        };
      } catch (e) {
      }
    }
  }
});

// node_modules/ws/lib/receiver.js
var require_receiver = __commonJS({
  "node_modules/ws/lib/receiver.js"(exports, module) {
    "use strict";
    var { Writable } = __require("stream");
    var PerMessageDeflate2 = require_permessage_deflate();
    var {
      BINARY_TYPES,
      EMPTY_BUFFER,
      kStatusCode,
      kWebSocket
    } = require_constants();
    var { concat, toArrayBuffer, unmask } = require_buffer_util();
    var { isValidStatusCode, isValidUTF8 } = require_validation();
    var FastBuffer = Buffer[Symbol.species];
    var GET_INFO = 0;
    var GET_PAYLOAD_LENGTH_16 = 1;
    var GET_PAYLOAD_LENGTH_64 = 2;
    var GET_MASK = 3;
    var GET_DATA = 4;
    var INFLATING = 5;
    var DEFER_EVENT = 6;
    var Receiver2 = class extends Writable {
      /**
       * Creates a Receiver instance.
       *
       * @param {Object} [options] Options object
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {String} [options.binaryType=nodebuffer] The type for binary data
       * @param {Object} [options.extensions] An object containing the negotiated
       *     extensions
       * @param {Boolean} [options.isServer=false] Specifies whether to operate in
       *     client or server mode
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       */
      constructor(options = {}) {
        super();
        this._allowSynchronousEvents = options.allowSynchronousEvents !== void 0 ? options.allowSynchronousEvents : true;
        this._binaryType = options.binaryType || BINARY_TYPES[0];
        this._extensions = options.extensions || {};
        this._isServer = !!options.isServer;
        this._maxBufferedChunks = options.maxBufferedChunks | 0;
        this._maxFragments = options.maxFragments | 0;
        this._maxPayload = options.maxPayload | 0;
        this._skipUTF8Validation = !!options.skipUTF8Validation;
        this[kWebSocket] = void 0;
        this._bufferedBytes = 0;
        this._buffers = [];
        this._compressed = false;
        this._payloadLength = 0;
        this._mask = void 0;
        this._fragmented = 0;
        this._masked = false;
        this._fin = false;
        this._opcode = 0;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._numFragments = 0;
        this._fragments = [];
        this._errored = false;
        this._loop = false;
        this._state = GET_INFO;
      }
      /**
       * Implements `Writable.prototype._write()`.
       *
       * @param {Buffer} chunk The chunk of data to write
       * @param {String} encoding The character encoding of `chunk`
       * @param {Function} cb Callback
       * @private
       */
      _write(chunk, encoding, cb) {
        if (this._opcode === 8 && this._state == GET_INFO) return cb();
        if (this._maxBufferedChunks > 0 && this._buffers.length >= this._maxBufferedChunks) {
          cb(
            this.createError(
              RangeError,
              "Too many buffered chunks",
              false,
              1008,
              "WS_ERR_TOO_MANY_BUFFERED_PARTS"
            )
          );
          return;
        }
        this._bufferedBytes += chunk.length;
        this._buffers.push(chunk);
        this.startLoop(cb);
      }
      /**
       * Consumes `n` bytes from the buffered data.
       *
       * @param {Number} n The number of bytes to consume
       * @return {Buffer} The consumed bytes
       * @private
       */
      consume(n) {
        this._bufferedBytes -= n;
        if (n === this._buffers[0].length) return this._buffers.shift();
        if (n < this._buffers[0].length) {
          const buf = this._buffers[0];
          this._buffers[0] = new FastBuffer(
            buf.buffer,
            buf.byteOffset + n,
            buf.length - n
          );
          return new FastBuffer(buf.buffer, buf.byteOffset, n);
        }
        const dst = Buffer.allocUnsafe(n);
        do {
          const buf = this._buffers[0];
          const offset = dst.length - n;
          if (n >= buf.length) {
            dst.set(this._buffers.shift(), offset);
          } else {
            dst.set(new Uint8Array(buf.buffer, buf.byteOffset, n), offset);
            this._buffers[0] = new FastBuffer(
              buf.buffer,
              buf.byteOffset + n,
              buf.length - n
            );
          }
          n -= buf.length;
        } while (n > 0);
        return dst;
      }
      /**
       * Starts the parsing loop.
       *
       * @param {Function} cb Callback
       * @private
       */
      startLoop(cb) {
        this._loop = true;
        do {
          switch (this._state) {
            case GET_INFO:
              this.getInfo(cb);
              break;
            case GET_PAYLOAD_LENGTH_16:
              this.getPayloadLength16(cb);
              break;
            case GET_PAYLOAD_LENGTH_64:
              this.getPayloadLength64(cb);
              break;
            case GET_MASK:
              this.getMask();
              break;
            case GET_DATA:
              this.getData(cb);
              break;
            case INFLATING:
            case DEFER_EVENT:
              this._loop = false;
              return;
          }
        } while (this._loop);
        if (!this._errored) cb();
      }
      /**
       * Reads the first two bytes of a frame.
       *
       * @param {Function} cb Callback
       * @private
       */
      getInfo(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        let buf = this._buffers[0];
        if (buf.length > 2) {
          this._bufferedBytes -= 2;
          this._buffers[0] = new FastBuffer(
            buf.buffer,
            buf.byteOffset + 2,
            buf.length - 2
          );
        } else {
          buf = this.consume(2);
        }
        if ((buf[0] & 48) !== 0) {
          const error = this.createError(
            RangeError,
            "RSV2 and RSV3 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_2_3"
          );
          cb(error);
          return;
        }
        const compressed = (buf[0] & 64) === 64;
        if (compressed && !this._extensions[PerMessageDeflate2.extensionName]) {
          const error = this.createError(
            RangeError,
            "RSV1 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_1"
          );
          cb(error);
          return;
        }
        this._fin = (buf[0] & 128) === 128;
        this._opcode = buf[0] & 15;
        this._payloadLength = buf[1] & 127;
        if (this._opcode === 0) {
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (!this._fragmented) {
            const error = this.createError(
              RangeError,
              "invalid opcode 0",
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._opcode = this._fragmented;
        } else if (this._opcode === 1 || this._opcode === 2) {
          if (this._fragmented) {
            const error = this.createError(
              RangeError,
              `invalid opcode ${this._opcode}`,
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._compressed = compressed;
        } else if (this._opcode > 7 && this._opcode < 11) {
          if (!this._fin) {
            const error = this.createError(
              RangeError,
              "FIN must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_FIN"
            );
            cb(error);
            return;
          }
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (this._payloadLength > 125 || this._opcode === 8 && this._payloadLength === 1) {
            const error = this.createError(
              RangeError,
              `invalid payload length ${this._payloadLength}`,
              true,
              1002,
              "WS_ERR_INVALID_CONTROL_PAYLOAD_LENGTH"
            );
            cb(error);
            return;
          }
        } else {
          const error = this.createError(
            RangeError,
            `invalid opcode ${this._opcode}`,
            true,
            1002,
            "WS_ERR_INVALID_OPCODE"
          );
          cb(error);
          return;
        }
        if (!this._fin && !this._fragmented) this._fragmented = this._opcode;
        this._masked = (buf[1] & 128) === 128;
        if (this._isServer) {
          if (!this._masked) {
            const error = this.createError(
              RangeError,
              "MASK must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_MASK"
            );
            cb(error);
            return;
          }
        } else if (this._masked) {
          const error = this.createError(
            RangeError,
            "MASK must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_MASK"
          );
          cb(error);
          return;
        }
        if (this._payloadLength === 126) this._state = GET_PAYLOAD_LENGTH_16;
        else if (this._payloadLength === 127) this._state = GET_PAYLOAD_LENGTH_64;
        else this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+16).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength16(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        this._payloadLength = this.consume(2).readUInt16BE(0);
        this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+64).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength64(cb) {
        if (this._bufferedBytes < 8) {
          this._loop = false;
          return;
        }
        const buf = this.consume(8);
        const num = buf.readUInt32BE(0);
        if (num > Math.pow(2, 53 - 32) - 1) {
          const error = this.createError(
            RangeError,
            "Unsupported WebSocket frame: payload length > 2^53 - 1",
            false,
            1009,
            "WS_ERR_UNSUPPORTED_DATA_PAYLOAD_LENGTH"
          );
          cb(error);
          return;
        }
        this._payloadLength = num * Math.pow(2, 32) + buf.readUInt32BE(4);
        this.haveLength(cb);
      }
      /**
       * Payload length has been read.
       *
       * @param {Function} cb Callback
       * @private
       */
      haveLength(cb) {
        if (this._payloadLength && this._opcode < 8) {
          this._totalPayloadLength += this._payloadLength;
          if (this._totalPayloadLength > this._maxPayload && this._maxPayload > 0) {
            const error = this.createError(
              RangeError,
              "Max payload size exceeded",
              false,
              1009,
              "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
            );
            cb(error);
            return;
          }
        }
        if (this._masked) this._state = GET_MASK;
        else this._state = GET_DATA;
      }
      /**
       * Reads mask bytes.
       *
       * @private
       */
      getMask() {
        if (this._bufferedBytes < 4) {
          this._loop = false;
          return;
        }
        this._mask = this.consume(4);
        this._state = GET_DATA;
      }
      /**
       * Reads data bytes.
       *
       * @param {Function} cb Callback
       * @private
       */
      getData(cb) {
        let data = EMPTY_BUFFER;
        if (this._payloadLength) {
          if (this._bufferedBytes < this._payloadLength) {
            this._loop = false;
            return;
          }
          data = this.consume(this._payloadLength);
          if (this._masked && (this._mask[0] | this._mask[1] | this._mask[2] | this._mask[3]) !== 0) {
            unmask(data, this._mask);
          }
        }
        this._mask = void 0;
        if (this._opcode > 7) {
          this.controlMessage(data, cb);
          return;
        }
        if (this._maxFragments > 0 && ++this._numFragments > this._maxFragments) {
          const error = this.createError(
            RangeError,
            "Too many message fragments",
            false,
            1008,
            "WS_ERR_TOO_MANY_BUFFERED_PARTS"
          );
          cb(error);
          return;
        }
        if (this._compressed) {
          this._state = INFLATING;
          this.decompress(data, cb);
          return;
        }
        if (data.length) {
          this._messageLength = this._totalPayloadLength;
          this._fragments.push(data);
        }
        this.dataMessage(cb);
      }
      /**
       * Decompresses data.
       *
       * @param {Buffer} data Compressed data
       * @param {Function} cb Callback
       * @private
       */
      decompress(data, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        perMessageDeflate.decompress(data, this._fin, (err, buf) => {
          if (err) return cb(err);
          if (buf.length) {
            this._messageLength += buf.length;
            if (this._messageLength > this._maxPayload && this._maxPayload > 0) {
              const error = this.createError(
                RangeError,
                "Max payload size exceeded",
                false,
                1009,
                "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
              );
              cb(error);
              return;
            }
            this._fragments.push(buf);
          }
          this.dataMessage(cb);
          if (this._state === GET_INFO) this.startLoop(cb);
        });
      }
      /**
       * Handles a data message.
       *
       * @param {Function} cb Callback
       * @private
       */
      dataMessage(cb) {
        if (!this._fin) {
          this._state = GET_INFO;
          return;
        }
        const messageLength = this._messageLength;
        const fragments = this._fragments;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._fragmented = 0;
        this._numFragments = 0;
        this._fragments = [];
        if (this._opcode === 2) {
          let data;
          if (this._binaryType === "nodebuffer") {
            data = concat(fragments, messageLength);
          } else if (this._binaryType === "arraybuffer") {
            data = toArrayBuffer(concat(fragments, messageLength));
          } else if (this._binaryType === "blob") {
            data = new Blob(fragments);
          } else {
            data = fragments;
          }
          if (this._allowSynchronousEvents) {
            this.emit("message", data, true);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", data, true);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        } else {
          const buf = concat(fragments, messageLength);
          if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
            const error = this.createError(
              Error,
              "invalid UTF-8 sequence",
              true,
              1007,
              "WS_ERR_INVALID_UTF8"
            );
            cb(error);
            return;
          }
          if (this._state === INFLATING || this._allowSynchronousEvents) {
            this.emit("message", buf, false);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", buf, false);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        }
      }
      /**
       * Handles a control message.
       *
       * @param {Buffer} data Data to handle
       * @return {(Error|RangeError|undefined)} A possible error
       * @private
       */
      controlMessage(data, cb) {
        if (this._opcode === 8) {
          if (data.length === 0) {
            this._loop = false;
            this.emit("conclude", 1005, EMPTY_BUFFER);
            this.end();
          } else {
            const code = data.readUInt16BE(0);
            if (!isValidStatusCode(code)) {
              const error = this.createError(
                RangeError,
                `invalid status code ${code}`,
                true,
                1002,
                "WS_ERR_INVALID_CLOSE_CODE"
              );
              cb(error);
              return;
            }
            const buf = new FastBuffer(
              data.buffer,
              data.byteOffset + 2,
              data.length - 2
            );
            if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
              const error = this.createError(
                Error,
                "invalid UTF-8 sequence",
                true,
                1007,
                "WS_ERR_INVALID_UTF8"
              );
              cb(error);
              return;
            }
            this._loop = false;
            this.emit("conclude", code, buf);
            this.end();
          }
          this._state = GET_INFO;
          return;
        }
        if (this._allowSynchronousEvents) {
          this.emit(this._opcode === 9 ? "ping" : "pong", data);
          this._state = GET_INFO;
        } else {
          this._state = DEFER_EVENT;
          setImmediate(() => {
            this.emit(this._opcode === 9 ? "ping" : "pong", data);
            this._state = GET_INFO;
            this.startLoop(cb);
          });
        }
      }
      /**
       * Builds an error object.
       *
       * @param {function(new:Error|RangeError)} ErrorCtor The error constructor
       * @param {String} message The error message
       * @param {Boolean} prefix Specifies whether or not to add a default prefix to
       *     `message`
       * @param {Number} statusCode The status code
       * @param {String} errorCode The exposed error code
       * @return {(Error|RangeError)} The error
       * @private
       */
      createError(ErrorCtor, message, prefix, statusCode, errorCode) {
        this._loop = false;
        this._errored = true;
        const err = new ErrorCtor(
          prefix ? `Invalid WebSocket frame: ${message}` : message
        );
        Error.captureStackTrace(err, this.createError);
        err.code = errorCode;
        err[kStatusCode] = statusCode;
        return err;
      }
    };
    module.exports = Receiver2;
  }
});

// node_modules/ws/lib/sender.js
var require_sender = __commonJS({
  "node_modules/ws/lib/sender.js"(exports, module) {
    "use strict";
    var { Duplex } = __require("stream");
    var { randomFillSync } = __require("crypto");
    var {
      types: { isUint8Array }
    } = __require("util");
    var PerMessageDeflate2 = require_permessage_deflate();
    var { EMPTY_BUFFER, kWebSocket, NOOP } = require_constants();
    var { isBlob, isValidStatusCode } = require_validation();
    var { mask: applyMask, toBuffer } = require_buffer_util();
    var kByteLength = Symbol("kByteLength");
    var maskBuffer = Buffer.alloc(4);
    var RANDOM_POOL_SIZE = 8 * 1024;
    var randomPool;
    var randomPoolPointer = RANDOM_POOL_SIZE;
    var DEFAULT = 0;
    var DEFLATING = 1;
    var GET_BLOB_DATA = 2;
    var Sender2 = class _Sender {
      /**
       * Creates a Sender instance.
       *
       * @param {Duplex} socket The connection socket
       * @param {Object} [extensions] An object containing the negotiated extensions
       * @param {Function} [generateMask] The function used to generate the masking
       *     key
       */
      constructor(socket, extensions, generateMask) {
        this._extensions = extensions || {};
        if (generateMask) {
          this._generateMask = generateMask;
          this._maskBuffer = Buffer.alloc(4);
        }
        this._socket = socket;
        this._firstFragment = true;
        this._compress = false;
        this._bufferedBytes = 0;
        this._queue = [];
        this._state = DEFAULT;
        this.onerror = NOOP;
        this[kWebSocket] = void 0;
      }
      /**
       * Frames a piece of data according to the HyBi WebSocket protocol.
       *
       * @param {(Buffer|String)} data The data to frame
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @return {(Buffer|String)[]} The framed data
       * @public
       */
      static frame(data, options) {
        let mask;
        let merge = false;
        let offset = 2;
        let skipMasking = false;
        if (options.mask) {
          mask = options.maskBuffer || maskBuffer;
          if (options.generateMask) {
            options.generateMask(mask);
          } else {
            if (randomPoolPointer === RANDOM_POOL_SIZE) {
              if (randomPool === void 0) {
                randomPool = Buffer.alloc(RANDOM_POOL_SIZE);
              }
              randomFillSync(randomPool, 0, RANDOM_POOL_SIZE);
              randomPoolPointer = 0;
            }
            mask[0] = randomPool[randomPoolPointer++];
            mask[1] = randomPool[randomPoolPointer++];
            mask[2] = randomPool[randomPoolPointer++];
            mask[3] = randomPool[randomPoolPointer++];
          }
          skipMasking = (mask[0] | mask[1] | mask[2] | mask[3]) === 0;
          offset = 6;
        }
        let dataLength;
        if (typeof data === "string") {
          if ((!options.mask || skipMasking) && options[kByteLength] !== void 0) {
            dataLength = options[kByteLength];
          } else {
            data = Buffer.from(data);
            dataLength = data.length;
          }
        } else {
          dataLength = data.length;
          merge = options.mask && options.readOnly && !skipMasking;
        }
        let payloadLength = dataLength;
        if (dataLength >= 65536) {
          offset += 8;
          payloadLength = 127;
        } else if (dataLength > 125) {
          offset += 2;
          payloadLength = 126;
        }
        const target = Buffer.allocUnsafe(merge ? dataLength + offset : offset);
        target[0] = options.fin ? options.opcode | 128 : options.opcode;
        if (options.rsv1) target[0] |= 64;
        target[1] = payloadLength;
        if (payloadLength === 126) {
          target.writeUInt16BE(dataLength, 2);
        } else if (payloadLength === 127) {
          target[2] = target[3] = 0;
          target.writeUIntBE(dataLength, 4, 6);
        }
        if (!options.mask) {
          return dataLength ? [target, data] : [target];
        }
        target[1] |= 128;
        target[offset - 4] = mask[0];
        target[offset - 3] = mask[1];
        target[offset - 2] = mask[2];
        target[offset - 1] = mask[3];
        if (!dataLength) return [target];
        if (skipMasking) return [target, data];
        if (merge) {
          applyMask(data, mask, target, offset, dataLength);
          return [target];
        }
        applyMask(data, mask, data, 0, dataLength);
        return [target, data];
      }
      /**
       * Sends a close message to the other peer.
       *
       * @param {Number} [code] The status code component of the body
       * @param {(String|Buffer)} [data] The message component of the body
       * @param {Boolean} [mask=false] Specifies whether or not to mask the message
       * @param {Function} [cb] Callback
       * @public
       */
      close(code, data, mask, cb) {
        let buf;
        if (code === void 0) {
          buf = EMPTY_BUFFER;
        } else if (typeof code !== "number" || !isValidStatusCode(code)) {
          throw new TypeError("First argument must be a valid error code number");
        } else if (data === void 0 || !data.length) {
          buf = Buffer.allocUnsafe(2);
          buf.writeUInt16BE(code, 0);
        } else {
          const length = Buffer.byteLength(data);
          if (length > 123) {
            throw new RangeError("The message must not be greater than 123 bytes");
          }
          buf = Buffer.allocUnsafe(2 + length);
          buf.writeUInt16BE(code, 0);
          if (typeof data === "string") {
            buf.write(data, 2);
          } else if (isUint8Array(data)) {
            buf.set(data, 2);
          } else {
            throw new TypeError("Second argument must be a string or a Uint8Array");
          }
        }
        const options = {
          [kByteLength]: buf.length,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 8,
          readOnly: false,
          rsv1: false
        };
        if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, buf, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(buf, options), cb);
        }
      }
      /**
       * Sends a ping message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      ping(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 9,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a pong message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      pong(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 10,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a data message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Object} options Options object
       * @param {Boolean} [options.binary=false] Specifies whether `data` is binary
       *     or text
       * @param {Boolean} [options.compress=false] Specifies whether or not to
       *     compress `data`
       * @param {Boolean} [options.fin=false] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Function} [cb] Callback
       * @public
       */
      send(data, options, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        let opcode = options.binary ? 2 : 1;
        let rsv1 = options.compress;
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (this._firstFragment) {
          this._firstFragment = false;
          if (rsv1 && perMessageDeflate && perMessageDeflate.params[perMessageDeflate._isServer ? "server_no_context_takeover" : "client_no_context_takeover"]) {
            rsv1 = byteLength >= perMessageDeflate._threshold;
          }
          this._compress = rsv1;
        } else {
          rsv1 = false;
          opcode = 0;
        }
        if (options.fin) this._firstFragment = true;
        const opts = {
          [kByteLength]: byteLength,
          fin: options.fin,
          generateMask: this._generateMask,
          mask: options.mask,
          maskBuffer: this._maskBuffer,
          opcode,
          readOnly,
          rsv1
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, this._compress, opts, cb]);
          } else {
            this.getBlobData(data, this._compress, opts, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, this._compress, opts, cb]);
        } else {
          this.dispatch(data, this._compress, opts, cb);
        }
      }
      /**
       * Gets the contents of a blob as binary data.
       *
       * @param {Blob} blob The blob
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     the data
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      getBlobData(blob, compress, options, cb) {
        this._bufferedBytes += options[kByteLength];
        this._state = GET_BLOB_DATA;
        blob.arrayBuffer().then((arrayBuffer) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while the blob was being read"
            );
            process.nextTick(callCallbacks, this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          const data = toBuffer(arrayBuffer);
          if (!compress) {
            this._state = DEFAULT;
            this.sendFrame(_Sender.frame(data, options), cb);
            this.dequeue();
          } else {
            this.dispatch(data, compress, options, cb);
          }
        }).catch((err) => {
          process.nextTick(onError, this, err, cb);
        });
      }
      /**
       * Dispatches a message.
       *
       * @param {(Buffer|String)} data The message to send
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     `data`
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      dispatch(data, compress, options, cb) {
        if (!compress) {
          this.sendFrame(_Sender.frame(data, options), cb);
          return;
        }
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        this._bufferedBytes += options[kByteLength];
        this._state = DEFLATING;
        perMessageDeflate.compress(data, options.fin, (_, buf) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while data was being compressed"
            );
            callCallbacks(this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          this._state = DEFAULT;
          options.readOnly = false;
          this.sendFrame(_Sender.frame(buf, options), cb);
          this.dequeue();
        });
      }
      /**
       * Executes queued send operations.
       *
       * @private
       */
      dequeue() {
        while (this._state === DEFAULT && this._queue.length) {
          const params = this._queue.shift();
          this._bufferedBytes -= params[3][kByteLength];
          Reflect.apply(params[0], this, params.slice(1));
        }
      }
      /**
       * Enqueues a send operation.
       *
       * @param {Array} params Send operation parameters.
       * @private
       */
      enqueue(params) {
        this._bufferedBytes += params[3][kByteLength];
        this._queue.push(params);
      }
      /**
       * Sends a frame.
       *
       * @param {(Buffer | String)[]} list The frame to send
       * @param {Function} [cb] Callback
       * @private
       */
      sendFrame(list, cb) {
        if (list.length === 2) {
          this._socket.cork();
          this._socket.write(list[0]);
          this._socket.write(list[1], cb);
          this._socket.uncork();
        } else {
          this._socket.write(list[0], cb);
        }
      }
    };
    module.exports = Sender2;
    function callCallbacks(sender, err, cb) {
      if (typeof cb === "function") cb(err);
      for (let i = 0; i < sender._queue.length; i++) {
        const params = sender._queue[i];
        const callback = params[params.length - 1];
        if (typeof callback === "function") callback(err);
      }
    }
    function onError(sender, err, cb) {
      callCallbacks(sender, err, cb);
      sender.onerror(err);
    }
  }
});

// node_modules/ws/lib/event-target.js
var require_event_target = __commonJS({
  "node_modules/ws/lib/event-target.js"(exports, module) {
    "use strict";
    var { kForOnEventAttribute, kListener } = require_constants();
    var kCode = Symbol("kCode");
    var kData = Symbol("kData");
    var kError = Symbol("kError");
    var kMessage = Symbol("kMessage");
    var kReason = Symbol("kReason");
    var kTarget = Symbol("kTarget");
    var kType = Symbol("kType");
    var kWasClean = Symbol("kWasClean");
    var Event = class {
      /**
       * Create a new `Event`.
       *
       * @param {String} type The name of the event
       * @throws {TypeError} If the `type` argument is not specified
       */
      constructor(type) {
        this[kTarget] = null;
        this[kType] = type;
      }
      /**
       * @type {*}
       */
      get target() {
        return this[kTarget];
      }
      /**
       * @type {String}
       */
      get type() {
        return this[kType];
      }
    };
    Object.defineProperty(Event.prototype, "target", { enumerable: true });
    Object.defineProperty(Event.prototype, "type", { enumerable: true });
    var CloseEvent = class extends Event {
      /**
       * Create a new `CloseEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {Number} [options.code=0] The status code explaining why the
       *     connection was closed
       * @param {String} [options.reason=''] A human-readable string explaining why
       *     the connection was closed
       * @param {Boolean} [options.wasClean=false] Indicates whether or not the
       *     connection was cleanly closed
       */
      constructor(type, options = {}) {
        super(type);
        this[kCode] = options.code === void 0 ? 0 : options.code;
        this[kReason] = options.reason === void 0 ? "" : options.reason;
        this[kWasClean] = options.wasClean === void 0 ? false : options.wasClean;
      }
      /**
       * @type {Number}
       */
      get code() {
        return this[kCode];
      }
      /**
       * @type {String}
       */
      get reason() {
        return this[kReason];
      }
      /**
       * @type {Boolean}
       */
      get wasClean() {
        return this[kWasClean];
      }
    };
    Object.defineProperty(CloseEvent.prototype, "code", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "reason", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "wasClean", { enumerable: true });
    var ErrorEvent = class extends Event {
      /**
       * Create a new `ErrorEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.error=null] The error that generated this event
       * @param {String} [options.message=''] The error message
       */
      constructor(type, options = {}) {
        super(type);
        this[kError] = options.error === void 0 ? null : options.error;
        this[kMessage] = options.message === void 0 ? "" : options.message;
      }
      /**
       * @type {*}
       */
      get error() {
        return this[kError];
      }
      /**
       * @type {String}
       */
      get message() {
        return this[kMessage];
      }
    };
    Object.defineProperty(ErrorEvent.prototype, "error", { enumerable: true });
    Object.defineProperty(ErrorEvent.prototype, "message", { enumerable: true });
    var MessageEvent = class extends Event {
      /**
       * Create a new `MessageEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.data=null] The message content
       */
      constructor(type, options = {}) {
        super(type);
        this[kData] = options.data === void 0 ? null : options.data;
      }
      /**
       * @type {*}
       */
      get data() {
        return this[kData];
      }
    };
    Object.defineProperty(MessageEvent.prototype, "data", { enumerable: true });
    var EventTarget = {
      /**
       * Register an event listener.
       *
       * @param {String} type A string representing the event type to listen for
       * @param {(Function|Object)} handler The listener to add
       * @param {Object} [options] An options object specifies characteristics about
       *     the event listener
       * @param {Boolean} [options.once=false] A `Boolean` indicating that the
       *     listener should be invoked at most once after being added. If `true`,
       *     the listener would be automatically removed when invoked.
       * @public
       */
      addEventListener(type, handler, options = {}) {
        for (const listener of this.listeners(type)) {
          if (!options[kForOnEventAttribute] && listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            return;
          }
        }
        let wrapper;
        if (type === "message") {
          wrapper = function onMessage(data, isBinary) {
            const event = new MessageEvent("message", {
              data: isBinary ? data : data.toString()
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "close") {
          wrapper = function onClose(code, message) {
            const event = new CloseEvent("close", {
              code,
              reason: message.toString(),
              wasClean: this._closeFrameReceived && this._closeFrameSent
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "error") {
          wrapper = function onError(error) {
            const event = new ErrorEvent("error", {
              error,
              message: error.message
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "open") {
          wrapper = function onOpen() {
            const event = new Event("open");
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else {
          return;
        }
        wrapper[kForOnEventAttribute] = !!options[kForOnEventAttribute];
        wrapper[kListener] = handler;
        if (options.once) {
          this.once(type, wrapper);
        } else {
          this.on(type, wrapper);
        }
      },
      /**
       * Remove an event listener.
       *
       * @param {String} type A string representing the event type to remove
       * @param {(Function|Object)} handler The listener to remove
       * @public
       */
      removeEventListener(type, handler) {
        for (const listener of this.listeners(type)) {
          if (listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            this.removeListener(type, listener);
            break;
          }
        }
      }
    };
    module.exports = {
      CloseEvent,
      ErrorEvent,
      Event,
      EventTarget,
      MessageEvent
    };
    function callListener(listener, thisArg, event) {
      if (typeof listener === "object" && listener.handleEvent) {
        listener.handleEvent.call(listener, event);
      } else {
        listener.call(thisArg, event);
      }
    }
  }
});

// node_modules/ws/lib/extension.js
var require_extension = __commonJS({
  "node_modules/ws/lib/extension.js"(exports, module) {
    "use strict";
    var { tokenChars } = require_validation();
    function push(dest, name, elem) {
      if (dest[name] === void 0) dest[name] = [elem];
      else dest[name].push(elem);
    }
    function parse(header) {
      const offers = /* @__PURE__ */ Object.create(null);
      let params = /* @__PURE__ */ Object.create(null);
      let mustUnescape = false;
      let isEscaping = false;
      let inQuotes = false;
      let extensionName;
      let paramName;
      let start = -1;
      let code = -1;
      let end = -1;
      let i = 0;
      for (; i < header.length; i++) {
        code = header.charCodeAt(i);
        if (extensionName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (i !== 0 && (code === 32 || code === 9)) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            const name = header.slice(start, end);
            if (code === 44) {
              push(offers, name, params);
              params = /* @__PURE__ */ Object.create(null);
            } else {
              extensionName = name;
            }
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else if (paramName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (code === 32 || code === 9) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            push(params, header.slice(start, end), true);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            start = end = -1;
          } else if (code === 61 && start !== -1 && end === -1) {
            paramName = header.slice(start, i);
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else {
          if (isEscaping) {
            if (tokenChars[code] !== 1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (start === -1) start = i;
            else if (!mustUnescape) mustUnescape = true;
            isEscaping = false;
          } else if (inQuotes) {
            if (tokenChars[code] === 1) {
              if (start === -1) start = i;
            } else if (code === 34 && start !== -1) {
              inQuotes = false;
              end = i;
            } else if (code === 92) {
              isEscaping = true;
            } else {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
          } else if (code === 34 && header.charCodeAt(i - 1) === 61) {
            inQuotes = true;
          } else if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (start !== -1 && (code === 32 || code === 9)) {
            if (end === -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            let value = header.slice(start, end);
            if (mustUnescape) {
              value = value.replace(/\\/g, "");
              mustUnescape = false;
            }
            push(params, paramName, value);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            paramName = void 0;
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        }
      }
      if (start === -1 || inQuotes || code === 32 || code === 9) {
        throw new SyntaxError("Unexpected end of input");
      }
      if (end === -1) end = i;
      const token = header.slice(start, end);
      if (extensionName === void 0) {
        push(offers, token, params);
      } else {
        if (paramName === void 0) {
          push(params, token, true);
        } else if (mustUnescape) {
          push(params, paramName, token.replace(/\\/g, ""));
        } else {
          push(params, paramName, token);
        }
        push(offers, extensionName, params);
      }
      return offers;
    }
    function format(extensions) {
      return Object.keys(extensions).map((extension2) => {
        let configurations = extensions[extension2];
        if (!Array.isArray(configurations)) configurations = [configurations];
        return configurations.map((params) => {
          return [extension2].concat(
            Object.keys(params).map((k) => {
              let values = params[k];
              if (!Array.isArray(values)) values = [values];
              return values.map((v) => v === true ? k : `${k}=${v}`).join("; ");
            })
          ).join("; ");
        }).join(", ");
      }).join(", ");
    }
    module.exports = { format, parse };
  }
});

// node_modules/ws/lib/websocket.js
var require_websocket = __commonJS({
  "node_modules/ws/lib/websocket.js"(exports, module) {
    "use strict";
    var EventEmitter2 = __require("events");
    var https = __require("https");
    var http = __require("http");
    var net = __require("net");
    var querystring = __require("querystring");
    var tls = __require("tls");
    var { randomBytes, createHash } = __require("crypto");
    var { Duplex, Readable } = __require("stream");
    var { URL } = __require("url");
    var PerMessageDeflate2 = require_permessage_deflate();
    var Receiver2 = require_receiver();
    var Sender2 = require_sender();
    var { isBlob } = require_validation();
    var {
      BINARY_TYPES,
      CLOSE_TIMEOUT,
      EMPTY_BUFFER,
      GUID,
      kForOnEventAttribute,
      kListener,
      kStatusCode,
      kWebSocket,
      NOOP
    } = require_constants();
    var {
      EventTarget: { addEventListener, removeEventListener }
    } = require_event_target();
    var { format, parse } = require_extension();
    var { toBuffer } = require_buffer_util();
    var kAborted = Symbol("kAborted");
    var protocolVersions = [8, 13];
    var readyStates = ["CONNECTING", "OPEN", "CLOSING", "CLOSED"];
    var subprotocolRegex = /^[!#$%&'*+\-.0-9A-Z^_`|a-z~]+$/;
    var WebSocket2 = class _WebSocket extends EventEmitter2 {
      /**
       * Create a new `WebSocket`.
       *
       * @param {(String|URL)} address The URL to which to connect
       * @param {(String|String[])} [protocols] The subprotocols
       * @param {Object} [options] Connection options
       */
      constructor(address, protocols, options) {
        super();
        this._binaryType = BINARY_TYPES[0];
        this._closeCode = 1006;
        this._closeFrameReceived = false;
        this._closeFrameSent = false;
        this._closeMessage = EMPTY_BUFFER;
        this._closeTimer = null;
        this._errorEmitted = false;
        this._extensions = {};
        this._paused = false;
        this._protocol = "";
        this._readyState = _WebSocket.CONNECTING;
        this._receiver = null;
        this._sender = null;
        this._socket = null;
        if (address !== null) {
          this._bufferedAmount = 0;
          this._isServer = false;
          this._redirects = 0;
          if (protocols === void 0) {
            if (!options || options.protocols === void 0) {
              protocols = [];
            } else if (Array.isArray(options.protocols)) {
              protocols = options.protocols;
            } else {
              protocols = [options.protocols];
            }
          } else if (!Array.isArray(protocols)) {
            if (typeof protocols === "object" && protocols !== null) {
              options = protocols;
              if (options.protocols === void 0) {
                protocols = [];
              } else if (Array.isArray(options.protocols)) {
                protocols = options.protocols;
              } else {
                protocols = [options.protocols];
              }
            } else {
              protocols = [protocols];
            }
          }
          options = initAsClient(this, address, protocols, options);
        } else {
          this._isServer = true;
        }
        if (options.autoPong) {
          this._autoPong = true;
          this._autoPongComplete = () => autoPongComplete(this);
          this._pendingAutoPongs = 0;
          this._maxPendingAutoPongs = options.maxPendingAutoPongs | 0;
        }
        this._closeTimeout = options.closeTimeout;
      }
      /**
       * For historical reasons, the custom "nodebuffer" type is used by the default
       * instead of "blob".
       *
       * @type {String}
       */
      get binaryType() {
        return this._binaryType;
      }
      set binaryType(type) {
        if (!BINARY_TYPES.includes(type)) return;
        this._binaryType = type;
        if (this._receiver) this._receiver._binaryType = type;
      }
      /**
       * @type {Number}
       */
      get bufferedAmount() {
        if (!this._socket) return this._bufferedAmount;
        return this._socket._writableState.length + this._sender._bufferedBytes;
      }
      /**
       * @type {String}
       */
      get extensions() {
        return Object.keys(this._extensions).join();
      }
      /**
       * @type {Boolean}
       */
      get isPaused() {
        return this._paused;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onclose() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onerror() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onopen() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onmessage() {
        return null;
      }
      /**
       * @type {String}
       */
      get protocol() {
        return this._protocol;
      }
      /**
       * @type {Number}
       */
      get readyState() {
        return this._readyState;
      }
      /**
       * @type {String}
       */
      get url() {
        return this._url;
      }
      /**
       * Set up the socket and the internal resources.
       *
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Object} options Options object
       * @param {Boolean} [options.allowSynchronousEvents=false] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message size
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @private
       */
      setSocket(socket, head, options) {
        const receiver = new Receiver2({
          allowSynchronousEvents: options.allowSynchronousEvents,
          binaryType: this.binaryType,
          extensions: this._extensions,
          isServer: this._isServer,
          maxBufferedChunks: options.maxBufferedChunks,
          maxFragments: options.maxFragments,
          maxPayload: options.maxPayload,
          skipUTF8Validation: options.skipUTF8Validation
        });
        const sender = new Sender2(socket, this._extensions, options.generateMask);
        this._receiver = receiver;
        this._sender = sender;
        this._socket = socket;
        receiver[kWebSocket] = this;
        sender[kWebSocket] = this;
        socket[kWebSocket] = this;
        receiver.on("conclude", receiverOnConclude);
        receiver.on("drain", receiverOnDrain);
        receiver.on("error", receiverOnError);
        receiver.on("message", receiverOnMessage);
        receiver.on("ping", receiverOnPing);
        receiver.on("pong", receiverOnPong);
        sender.onerror = senderOnError;
        if (socket.setTimeout) socket.setTimeout(0);
        if (socket.setNoDelay) socket.setNoDelay();
        if (head.length > 0) socket.unshift(head);
        socket.on("close", socketOnClose);
        socket.on("data", socketOnData);
        socket.on("end", socketOnEnd);
        socket.on("error", socketOnError);
        this._readyState = _WebSocket.OPEN;
        this.emit("open");
      }
      /**
       * Emit the `'close'` event.
       *
       * @private
       */
      emitClose() {
        if (!this._socket) {
          this._readyState = _WebSocket.CLOSED;
          this.emit("close", this._closeCode, this._closeMessage);
          return;
        }
        if (this._extensions[PerMessageDeflate2.extensionName]) {
          this._extensions[PerMessageDeflate2.extensionName].cleanup();
        }
        this._receiver.removeAllListeners();
        this._readyState = _WebSocket.CLOSED;
        this.emit("close", this._closeCode, this._closeMessage);
      }
      /**
       * Start a closing handshake.
       *
       *          +----------+   +-----------+   +----------+
       *     - - -|ws.close()|-->|close frame|-->|ws.close()|- - -
       *    |     +----------+   +-----------+   +----------+     |
       *          +----------+   +-----------+         |
       * CLOSING  |ws.close()|<--|close frame|<--+-----+       CLOSING
       *          +----------+   +-----------+   |
       *    |           |                        |   +---+        |
       *                +------------------------+-->|fin| - - - -
       *    |         +---+                      |   +---+
       *     - - - - -|fin|<---------------------+
       *              +---+
       *
       * @param {Number} [code] Status code explaining why the connection is closing
       * @param {(String|Buffer)} [data] The reason why the connection is
       *     closing
       * @public
       */
      close(code, data) {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this.readyState === _WebSocket.CLOSING) {
          if (this._closeFrameSent && (this._closeFrameReceived || this._receiver._writableState.errorEmitted)) {
            this._socket.end();
          }
          return;
        }
        this._sender.close(code, data, !this._isServer, (err) => {
          if (err) return;
          this._closeFrameSent = true;
          if (this._closeFrameReceived || this._receiver._writableState.errorEmitted) {
            this._socket.end();
          }
        });
        this._readyState = _WebSocket.CLOSING;
        setCloseTimer(this);
      }
      /**
       * Pause the socket.
       *
       * @public
       */
      pause() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = true;
        this._socket.pause();
      }
      /**
       * Send a ping.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the ping is sent
       * @public
       */
      ping(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.ping(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Send a pong.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the pong is sent
       * @public
       */
      pong(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.pong(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Resume the socket.
       *
       * @public
       */
      resume() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = false;
        if (!this._receiver._writableState.needDrain) this._socket.resume();
      }
      /**
       * Send a data message.
       *
       * @param {*} data The message to send
       * @param {Object} [options] Options object
       * @param {Boolean} [options.binary] Specifies whether `data` is binary or
       *     text
       * @param {Boolean} [options.compress] Specifies whether or not to compress
       *     `data`
       * @param {Boolean} [options.fin=true] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when data is written out
       * @public
       */
      send(data, options, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof options === "function") {
          cb = options;
          options = {};
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        const opts = {
          binary: typeof data !== "string",
          mask: !this._isServer,
          compress: true,
          fin: true,
          ...options
        };
        if (!this._extensions[PerMessageDeflate2.extensionName]) {
          opts.compress = false;
        }
        this._sender.send(data || EMPTY_BUFFER, opts, cb);
      }
      /**
       * Forcibly close the connection.
       *
       * @public
       */
      terminate() {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this._socket) {
          this._readyState = _WebSocket.CLOSING;
          this._socket.destroy();
        }
      }
    };
    Object.defineProperty(WebSocket2, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2.prototype, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2.prototype, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    [
      "binaryType",
      "bufferedAmount",
      "extensions",
      "isPaused",
      "protocol",
      "readyState",
      "url"
    ].forEach((property) => {
      Object.defineProperty(WebSocket2.prototype, property, { enumerable: true });
    });
    ["open", "error", "close", "message"].forEach((method) => {
      Object.defineProperty(WebSocket2.prototype, `on${method}`, {
        enumerable: true,
        get() {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) return listener[kListener];
          }
          return null;
        },
        set(handler) {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) {
              this.removeListener(method, listener);
              break;
            }
          }
          if (typeof handler !== "function") return;
          this.addEventListener(method, handler, {
            [kForOnEventAttribute]: true
          });
        }
      });
    });
    WebSocket2.prototype.addEventListener = addEventListener;
    WebSocket2.prototype.removeEventListener = removeEventListener;
    module.exports = WebSocket2;
    function initAsClient(websocket, address, protocols, options) {
      const opts = {
        allowSynchronousEvents: true,
        autoPong: true,
        closeTimeout: CLOSE_TIMEOUT,
        protocolVersion: protocolVersions[1],
        maxBufferedChunks: 256 * 1024,
        maxFragments: 16 * 1024,
        maxPayload: 100 * 1024 * 1024,
        maxPendingAutoPongs: 60,
        skipUTF8Validation: false,
        perMessageDeflate: true,
        followRedirects: false,
        maxRedirects: 10,
        ...options,
        socketPath: void 0,
        hostname: void 0,
        protocol: void 0,
        protocols: void 0,
        timeout: void 0,
        method: "GET",
        host: void 0,
        path: void 0,
        port: void 0
      };
      if (!protocolVersions.includes(opts.protocolVersion)) {
        throw new RangeError(
          `Unsupported protocol version: ${opts.protocolVersion} (supported versions: ${protocolVersions.join(", ")})`
        );
      }
      let parsedUrl;
      if (address instanceof URL) {
        parsedUrl = address;
      } else {
        try {
          parsedUrl = new URL(address);
        } catch {
          throw new SyntaxError(`Invalid URL: ${address}`);
        }
      }
      if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
        parsedUrl = new URL(parsedUrl);
        parsedUrl.protocol = parsedUrl.protocol === "http:" ? "ws:" : "wss:";
      }
      websocket._url = parsedUrl.href;
      const isSecure = parsedUrl.protocol === "wss:";
      const isIpcUrl = parsedUrl.protocol === "ws+unix:";
      let invalidUrlMessage;
      if (parsedUrl.protocol !== "ws:" && !isSecure && !isIpcUrl) {
        invalidUrlMessage = `The URL's protocol must be one of "ws:", "wss:", "http:", "https:", or "ws+unix:"`;
      } else if (isIpcUrl && !parsedUrl.pathname) {
        invalidUrlMessage = "The URL's pathname is empty";
      } else if (parsedUrl.hash) {
        invalidUrlMessage = "The URL contains a fragment identifier";
      }
      if (invalidUrlMessage) {
        const err = new SyntaxError(invalidUrlMessage);
        if (websocket._redirects === 0) {
          throw err;
        } else {
          emitErrorAndClose(websocket, err);
          return;
        }
      }
      const defaultPort = isSecure ? 443 : 80;
      const key = randomBytes(16).toString("base64");
      const request = isSecure ? https.request : http.request;
      const protocolSet = /* @__PURE__ */ new Set();
      let perMessageDeflate;
      opts.createConnection = opts.createConnection || (isSecure ? tlsConnect : netConnect);
      opts.defaultPort = opts.defaultPort || defaultPort;
      opts.port = parsedUrl.port || defaultPort;
      opts.host = parsedUrl.hostname.startsWith("[") ? parsedUrl.hostname.slice(1, -1) : parsedUrl.hostname;
      opts.headers = {
        ...opts.headers,
        "Sec-WebSocket-Version": opts.protocolVersion,
        "Sec-WebSocket-Key": key,
        Connection: "Upgrade",
        Upgrade: "websocket"
      };
      opts.path = parsedUrl.pathname + parsedUrl.search;
      opts.timeout = opts.handshakeTimeout;
      if (opts.perMessageDeflate) {
        perMessageDeflate = new PerMessageDeflate2({
          ...opts.perMessageDeflate,
          isServer: false,
          maxPayload: opts.maxPayload
        });
        opts.headers["Sec-WebSocket-Extensions"] = format({
          [PerMessageDeflate2.extensionName]: perMessageDeflate.offer()
        });
      }
      if (protocols.length) {
        for (const protocol of protocols) {
          if (typeof protocol !== "string" || !subprotocolRegex.test(protocol) || protocolSet.has(protocol)) {
            throw new SyntaxError(
              "An invalid or duplicated subprotocol was specified"
            );
          }
          protocolSet.add(protocol);
        }
        opts.headers["Sec-WebSocket-Protocol"] = protocols.join(",");
      }
      if (opts.origin) {
        if (opts.protocolVersion < 13) {
          opts.headers["Sec-WebSocket-Origin"] = opts.origin;
        } else {
          opts.headers.Origin = opts.origin;
        }
      }
      if (parsedUrl.username || parsedUrl.password) {
        const username = querystring.unescape(parsedUrl.username);
        const password = querystring.unescape(parsedUrl.password);
        opts.auth = `${username}:${password}`;
      }
      if (isIpcUrl) {
        const i = opts.path.indexOf(":");
        if (i === -1) {
          opts.socketPath = opts.path;
          opts.path = "";
        } else {
          opts.socketPath = opts.path.slice(0, i);
          opts.path = opts.path.slice(i + 1);
        }
      }
      let req;
      if (opts.followRedirects) {
        if (websocket._redirects === 0) {
          websocket._originalIpc = isIpcUrl;
          websocket._originalSecure = isSecure;
          websocket._originalHostOrSocketPath = isIpcUrl ? opts.socketPath : parsedUrl.host;
          const headers = options && options.headers;
          options = { ...options, headers: {} };
          if (headers) {
            for (const [key2, value] of Object.entries(headers)) {
              options.headers[key2.toLowerCase()] = value;
            }
          }
        } else if (websocket.listenerCount("redirect") === 0) {
          const isSameHost = isIpcUrl ? websocket._originalIpc ? opts.socketPath === websocket._originalHostOrSocketPath : false : websocket._originalIpc ? false : parsedUrl.host === websocket._originalHostOrSocketPath;
          if (!isSameHost || websocket._originalSecure && !isSecure) {
            delete opts.headers.authorization;
            delete opts.headers.cookie;
            if (!isSameHost) delete opts.headers.host;
            opts.auth = void 0;
          }
        }
        if (opts.auth && !options.headers.authorization) {
          options.headers.authorization = "Basic " + Buffer.from(opts.auth).toString("base64");
        }
        try {
          req = websocket._req = request(opts);
        } catch (err) {
          if (websocket._redirects === 0) throw err;
          emitErrorAndClose(websocket, err);
          return;
        }
        if (websocket._redirects) {
          websocket.emit("redirect", websocket.url, req);
        }
      } else {
        req = websocket._req = request(opts);
      }
      if (opts.timeout) {
        req.on("timeout", () => {
          abortHandshake(websocket, req, "Opening handshake has timed out");
        });
      }
      req.on("error", (err) => {
        if (req === null || req[kAborted]) return;
        req = websocket._req = null;
        emitErrorAndClose(websocket, err);
      });
      req.on("response", (res) => {
        const location = res.headers.location;
        const statusCode = res.statusCode;
        if (location && opts.followRedirects && statusCode >= 300 && statusCode < 400) {
          if (++websocket._redirects > opts.maxRedirects) {
            abortHandshake(websocket, req, "Maximum redirects exceeded");
            return;
          }
          req.abort();
          let addr;
          try {
            addr = new URL(location, address);
          } catch (e) {
            const err = new SyntaxError(`Invalid URL: ${location}`);
            emitErrorAndClose(websocket, err);
            return;
          }
          initAsClient(websocket, addr, protocols, options);
        } else if (!websocket.emit("unexpected-response", req, res)) {
          abortHandshake(
            websocket,
            req,
            `Unexpected server response: ${res.statusCode}`
          );
        }
      });
      req.on("upgrade", (res, socket, head) => {
        websocket.emit("upgrade", res);
        if (websocket.readyState !== WebSocket2.CONNECTING) return;
        req = websocket._req = null;
        const upgrade = res.headers.upgrade;
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          abortHandshake(websocket, socket, "Invalid Upgrade header");
          return;
        }
        const digest = createHash("sha1").update(key + GUID).digest("base64");
        if (res.headers["sec-websocket-accept"] !== digest) {
          abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Accept header");
          return;
        }
        const serverProt = res.headers["sec-websocket-protocol"];
        let protError;
        if (serverProt !== void 0) {
          if (!protocolSet.size) {
            protError = "Server sent a subprotocol but none was requested";
          } else if (!protocolSet.has(serverProt)) {
            protError = "Server sent an invalid subprotocol";
          }
        } else if (protocolSet.size) {
          protError = "Server sent no subprotocol";
        }
        if (protError) {
          abortHandshake(websocket, socket, protError);
          return;
        }
        if (serverProt) websocket._protocol = serverProt;
        const secWebSocketExtensions = res.headers["sec-websocket-extensions"];
        if (secWebSocketExtensions !== void 0) {
          if (!perMessageDeflate) {
            const message = "Server sent a Sec-WebSocket-Extensions header but no extension was requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          let extensions;
          try {
            extensions = parse(secWebSocketExtensions);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          const extensionNames = Object.keys(extensions);
          if (extensionNames.length !== 1 || extensionNames[0] !== PerMessageDeflate2.extensionName) {
            const message = "Server indicated an extension that was not requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          try {
            perMessageDeflate.accept(extensions[PerMessageDeflate2.extensionName]);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          websocket._extensions[PerMessageDeflate2.extensionName] = perMessageDeflate;
        }
        websocket.setSocket(socket, head, {
          allowSynchronousEvents: opts.allowSynchronousEvents,
          generateMask: opts.generateMask,
          maxBufferedChunks: opts.maxBufferedChunks,
          maxFragments: opts.maxFragments,
          maxPayload: opts.maxPayload,
          skipUTF8Validation: opts.skipUTF8Validation
        });
      });
      if (opts.finishRequest) {
        opts.finishRequest(req, websocket);
      } else {
        req.end();
      }
      return opts;
    }
    function emitErrorAndClose(websocket, err) {
      websocket._readyState = WebSocket2.CLOSING;
      websocket._errorEmitted = true;
      websocket.emit("error", err);
      websocket.emitClose();
    }
    function netConnect(options) {
      options.path = options.socketPath;
      return net.connect(options);
    }
    function tlsConnect(options) {
      options.path = void 0;
      if (!options.servername && options.servername !== "") {
        options.servername = net.isIP(options.host) ? "" : options.host;
      }
      return tls.connect(options);
    }
    function abortHandshake(websocket, stream, message) {
      websocket._readyState = WebSocket2.CLOSING;
      const err = new Error(message);
      Error.captureStackTrace(err, abortHandshake);
      if (stream.setHeader) {
        stream[kAborted] = true;
        stream.abort();
        if (stream.socket && !stream.socket.destroyed) {
          stream.socket.destroy();
        }
        process.nextTick(emitErrorAndClose, websocket, err);
      } else {
        stream.destroy(err);
        stream.once("error", websocket.emit.bind(websocket, "error"));
        stream.once("close", websocket.emitClose.bind(websocket));
      }
    }
    function sendAfterClose(websocket, data, cb) {
      if (data) {
        const length = isBlob(data) ? data.size : toBuffer(data).length;
        if (websocket._socket) websocket._sender._bufferedBytes += length;
        else websocket._bufferedAmount += length;
      }
      if (cb) {
        const err = new Error(
          `WebSocket is not open: readyState ${websocket.readyState} (${readyStates[websocket.readyState]})`
        );
        process.nextTick(cb, err);
      }
    }
    function receiverOnConclude(code, reason) {
      const websocket = this[kWebSocket];
      websocket._closeFrameReceived = true;
      websocket._closeCode = code;
      if (reason.length === 0) {
        websocket._closeMessage = EMPTY_BUFFER;
      } else {
        websocket._closeMessage = Buffer.allocUnsafeSlow(reason.length);
        websocket._closeMessage.set(reason);
      }
      if (websocket._socket[kWebSocket] === void 0) return;
      websocket._socket.removeListener("data", socketOnData);
      process.nextTick(resume, websocket._socket);
      if (code === 1005) websocket.close();
      else websocket.close(code, reason);
    }
    function receiverOnDrain() {
      const websocket = this[kWebSocket];
      if (!websocket.isPaused) websocket._socket.resume();
    }
    function receiverOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket._socket[kWebSocket] !== void 0) {
        websocket._socket.removeListener("data", socketOnData);
        process.nextTick(resume, websocket._socket);
        websocket.close(err[kStatusCode]);
      }
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function receiverOnFinish() {
      this[kWebSocket].emitClose();
    }
    function receiverOnMessage(data, isBinary) {
      this[kWebSocket].emit("message", data, isBinary);
    }
    function receiverOnPing(data) {
      const websocket = this[kWebSocket];
      if (websocket._autoPong && websocket.readyState === WebSocket2.OPEN) {
        if (websocket._maxPendingAutoPongs > 0 && websocket._pendingAutoPongs >= websocket._maxPendingAutoPongs) {
          websocket.terminate();
        } else {
          websocket._pendingAutoPongs++;
          websocket.pong(data, !this._isServer, websocket._autoPongComplete);
        }
      }
      websocket.emit("ping", data);
    }
    function autoPongComplete(websocket) {
      websocket._pendingAutoPongs--;
    }
    function receiverOnPong(data) {
      this[kWebSocket].emit("pong", data);
    }
    function resume(stream) {
      stream.resume();
    }
    function senderOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket.readyState === WebSocket2.CLOSED) return;
      if (websocket.readyState === WebSocket2.OPEN) {
        websocket._readyState = WebSocket2.CLOSING;
        setCloseTimer(websocket);
      }
      this._socket.end();
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function setCloseTimer(websocket) {
      websocket._closeTimer = setTimeout(
        websocket._socket.destroy.bind(websocket._socket),
        websocket._closeTimeout
      );
    }
    function socketOnClose() {
      const websocket = this[kWebSocket];
      this.removeListener("close", socketOnClose);
      this.removeListener("data", socketOnData);
      this.removeListener("end", socketOnEnd);
      websocket._readyState = WebSocket2.CLOSING;
      if (!this._readableState.endEmitted && !websocket._closeFrameReceived && !websocket._receiver._writableState.errorEmitted && this._readableState.length !== 0) {
        const chunk = this.read(this._readableState.length);
        websocket._receiver.write(chunk);
      }
      websocket._receiver.end();
      this[kWebSocket] = void 0;
      clearTimeout(websocket._closeTimer);
      if (websocket._receiver._writableState.finished || websocket._receiver._writableState.errorEmitted) {
        websocket.emitClose();
      } else {
        websocket._receiver.on("error", receiverOnFinish);
        websocket._receiver.on("finish", receiverOnFinish);
      }
    }
    function socketOnData(chunk) {
      if (!this[kWebSocket]._receiver.write(chunk)) {
        this.pause();
      }
    }
    function socketOnEnd() {
      const websocket = this[kWebSocket];
      websocket._readyState = WebSocket2.CLOSING;
      websocket._receiver.end();
      this.end();
    }
    function socketOnError() {
      const websocket = this[kWebSocket];
      this.removeListener("error", socketOnError);
      this.on("error", NOOP);
      if (websocket) {
        websocket._readyState = WebSocket2.CLOSING;
        this.destroy();
      }
    }
  }
});

// node_modules/ws/lib/stream.js
var require_stream = __commonJS({
  "node_modules/ws/lib/stream.js"(exports, module) {
    "use strict";
    var WebSocket2 = require_websocket();
    var { Duplex } = __require("stream");
    function emitClose(stream) {
      stream.emit("close");
    }
    function duplexOnEnd() {
      if (!this.destroyed && this._writableState.finished) {
        this.destroy();
      }
    }
    function duplexOnError(err) {
      this.removeListener("error", duplexOnError);
      this.destroy();
      if (this.listenerCount("error") === 0) {
        this.emit("error", err);
      }
    }
    function createWebSocketStream2(ws, options) {
      let terminateOnDestroy = true;
      const duplex = new Duplex({
        ...options,
        autoDestroy: false,
        emitClose: false,
        objectMode: false,
        writableObjectMode: false
      });
      ws.on("message", function message(msg, isBinary) {
        const data = !isBinary && duplex._readableState.objectMode ? msg.toString() : msg;
        if (!duplex.push(data)) ws.pause();
      });
      ws.once("error", function error(err) {
        if (duplex.destroyed) return;
        terminateOnDestroy = false;
        duplex.destroy(err);
      });
      ws.once("close", function close() {
        if (duplex.destroyed) return;
        duplex.push(null);
      });
      duplex._destroy = function(err, callback) {
        if (ws.readyState === ws.CLOSED) {
          callback(err);
          process.nextTick(emitClose, duplex);
          return;
        }
        let called = false;
        ws.once("error", function error(err2) {
          called = true;
          callback(err2);
        });
        ws.once("close", function close() {
          if (!called) callback(err);
          process.nextTick(emitClose, duplex);
        });
        if (terminateOnDestroy) ws.terminate();
      };
      duplex._final = function(callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open() {
            duplex._final(callback);
          });
          return;
        }
        if (ws._socket === null) return;
        if (ws._socket._writableState.finished) {
          callback();
          if (duplex._readableState.endEmitted) duplex.destroy();
        } else {
          ws._socket.once("finish", function finish() {
            callback();
          });
          ws.close();
        }
      };
      duplex._read = function() {
        if (ws.isPaused) ws.resume();
      };
      duplex._write = function(chunk, encoding, callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open() {
            duplex._write(chunk, encoding, callback);
          });
          return;
        }
        ws.send(chunk, callback);
      };
      duplex.on("end", duplexOnEnd);
      duplex.on("error", duplexOnError);
      return duplex;
    }
    module.exports = createWebSocketStream2;
  }
});

// node_modules/ws/lib/subprotocol.js
var require_subprotocol = __commonJS({
  "node_modules/ws/lib/subprotocol.js"(exports, module) {
    "use strict";
    var { tokenChars } = require_validation();
    function parse(header) {
      const protocols = /* @__PURE__ */ new Set();
      let start = -1;
      let end = -1;
      let i = 0;
      for (i; i < header.length; i++) {
        const code = header.charCodeAt(i);
        if (end === -1 && tokenChars[code] === 1) {
          if (start === -1) start = i;
        } else if (i !== 0 && (code === 32 || code === 9)) {
          if (end === -1 && start !== -1) end = i;
        } else if (code === 44) {
          if (start === -1) {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
          if (end === -1) end = i;
          const protocol2 = header.slice(start, end);
          if (protocols.has(protocol2)) {
            throw new SyntaxError(`The "${protocol2}" subprotocol is duplicated`);
          }
          protocols.add(protocol2);
          start = end = -1;
        } else {
          throw new SyntaxError(`Unexpected character at index ${i}`);
        }
      }
      if (start === -1 || end !== -1) {
        throw new SyntaxError("Unexpected end of input");
      }
      const protocol = header.slice(start, i);
      if (protocols.has(protocol)) {
        throw new SyntaxError(`The "${protocol}" subprotocol is duplicated`);
      }
      protocols.add(protocol);
      return protocols;
    }
    module.exports = { parse };
  }
});

// node_modules/ws/lib/websocket-server.js
var require_websocket_server = __commonJS({
  "node_modules/ws/lib/websocket-server.js"(exports, module) {
    "use strict";
    var EventEmitter2 = __require("events");
    var http = __require("http");
    var { Duplex } = __require("stream");
    var { createHash } = __require("crypto");
    var extension2 = require_extension();
    var PerMessageDeflate2 = require_permessage_deflate();
    var subprotocol2 = require_subprotocol();
    var WebSocket2 = require_websocket();
    var { CLOSE_TIMEOUT, GUID, kWebSocket } = require_constants();
    var keyRegex = /^[+/0-9A-Za-z]{22}==$/;
    var RUNNING = 0;
    var CLOSING = 1;
    var CLOSED = 2;
    var WebSocketServer2 = class extends EventEmitter2 {
      /**
       * Create a `WebSocketServer` instance.
       *
       * @param {Object} options Configuration options
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Boolean} [options.autoPong=true] Specifies whether or not to
       *     automatically send a pong in response to a ping
       * @param {Number} [options.backlog=511] The maximum length of the queue of
       *     pending connections
       * @param {Boolean} [options.clientTracking=true] Specifies whether or not to
       *     track clients
       * @param {Number} [options.closeTimeout=30000] Duration in milliseconds to
       *     wait for the closing handshake to finish after `websocket.close()` is
       *     called
       * @param {Function} [options.handleProtocols] A hook to handle protocols
       * @param {String} [options.host] The hostname where to bind the server
       * @param {Number} [options.maxBufferedChunks=262144] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=16384] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=104857600] The maximum allowed message
       *     size
       * @param {Number} [options.maxPendingAutoPongs=60] The maximum number of
       *     pending automatic pongs
       * @param {Boolean} [options.noServer=false] Enable no server mode
       * @param {String} [options.path] Accept only connections matching this path
       * @param {(Boolean|Object)} [options.perMessageDeflate=false] Enable/disable
       *     permessage-deflate
       * @param {Number} [options.port] The port where to bind the server
       * @param {(http.Server|https.Server)} [options.server] A pre-created HTTP/S
       *     server to use
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @param {Function} [options.verifyClient] A hook to reject connections
       * @param {Function} [options.WebSocket=WebSocket] Specifies the `WebSocket`
       *     class to use. It must be the `WebSocket` class or class that extends it
       * @param {Function} [callback] A listener for the `listening` event
       */
      constructor(options, callback) {
        super();
        options = {
          allowSynchronousEvents: true,
          autoPong: true,
          maxBufferedChunks: 256 * 1024,
          maxFragments: 16 * 1024,
          maxPayload: 100 * 1024 * 1024,
          maxPendingAutoPongs: 60,
          skipUTF8Validation: false,
          perMessageDeflate: false,
          handleProtocols: null,
          clientTracking: true,
          closeTimeout: CLOSE_TIMEOUT,
          verifyClient: null,
          noServer: false,
          backlog: null,
          // use default (511 as implemented in net.js)
          server: null,
          host: null,
          path: null,
          port: null,
          WebSocket: WebSocket2,
          ...options
        };
        if (options.port == null && !options.server && !options.noServer || options.port != null && (options.server || options.noServer) || options.server && options.noServer) {
          throw new TypeError(
            'One and only one of the "port", "server", or "noServer" options must be specified'
          );
        }
        if (options.port != null) {
          this._server = http.createServer((req, res) => {
            const body = http.STATUS_CODES[426];
            res.writeHead(426, {
              "Content-Length": body.length,
              "Content-Type": "text/plain"
            });
            res.end(body);
          });
          this._server.listen(
            options.port,
            options.host,
            options.backlog,
            callback
          );
        } else if (options.server) {
          this._server = options.server;
        }
        if (this._server) {
          const emitConnection = this.emit.bind(this, "connection");
          this._removeListeners = addListeners(this._server, {
            listening: this.emit.bind(this, "listening"),
            error: this.emit.bind(this, "error"),
            upgrade: (req, socket, head) => {
              this.handleUpgrade(req, socket, head, emitConnection);
            }
          });
        }
        if (options.perMessageDeflate === true) options.perMessageDeflate = {};
        if (options.clientTracking) {
          this.clients = /* @__PURE__ */ new Set();
          this._shouldEmitClose = false;
        }
        this.options = options;
        this._state = RUNNING;
      }
      /**
       * Returns the bound address, the address family name, and port of the server
       * as reported by the operating system if listening on an IP socket.
       * If the server is listening on a pipe or UNIX domain socket, the name is
       * returned as a string.
       *
       * @return {(Object|String|null)} The address of the server
       * @public
       */
      address() {
        if (this.options.noServer) {
          throw new Error('The server is operating in "noServer" mode');
        }
        if (!this._server) return null;
        return this._server.address();
      }
      /**
       * Stop the server from accepting new connections and emit the `'close'` event
       * when all existing connections are closed.
       *
       * @param {Function} [cb] A one-time listener for the `'close'` event
       * @public
       */
      close(cb) {
        if (this._state === CLOSED) {
          if (cb) {
            this.once("close", () => {
              cb(new Error("The server is not running"));
            });
          }
          process.nextTick(emitClose, this);
          return;
        }
        if (cb) this.once("close", cb);
        if (this._state === CLOSING) return;
        this._state = CLOSING;
        if (this.options.noServer || this.options.server) {
          if (this._server) {
            this._removeListeners();
            this._removeListeners = this._server = null;
          }
          if (this.clients) {
            if (!this.clients.size) {
              process.nextTick(emitClose, this);
            } else {
              this._shouldEmitClose = true;
            }
          } else {
            process.nextTick(emitClose, this);
          }
        } else {
          const server = this._server;
          this._removeListeners();
          this._removeListeners = this._server = null;
          server.close(() => {
            emitClose(this);
          });
        }
      }
      /**
       * See if a given request should be handled by this server instance.
       *
       * @param {http.IncomingMessage} req Request object to inspect
       * @return {Boolean} `true` if the request is valid, else `false`
       * @public
       */
      shouldHandle(req) {
        if (this.options.path) {
          const index = req.url.indexOf("?");
          const pathname = index !== -1 ? req.url.slice(0, index) : req.url;
          if (pathname !== this.options.path) return false;
        }
        return true;
      }
      /**
       * Handle a HTTP Upgrade request.
       *
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @public
       */
      handleUpgrade(req, socket, head, cb) {
        socket.on("error", socketOnError);
        const key = req.headers["sec-websocket-key"];
        const upgrade = req.headers.upgrade;
        const version = req.headers["sec-websocket-version"];
        if (req.method !== "GET") {
          const message = "Invalid HTTP method";
          abortHandshakeOrEmitwsClientError(this, req, socket, 405, message);
          return;
        }
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          const message = "Invalid Upgrade header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (key === void 0 || !keyRegex.test(key)) {
          const message = "Missing or invalid Sec-WebSocket-Key header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (version !== "13" && version !== "8") {
          const message = "Missing or invalid Sec-WebSocket-Version header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message, {
            "Sec-WebSocket-Version": "13, 8"
          });
          return;
        }
        if (!this.shouldHandle(req)) {
          abortHandshake(socket, 400);
          return;
        }
        const secWebSocketProtocol = req.headers["sec-websocket-protocol"];
        let protocols = /* @__PURE__ */ new Set();
        if (secWebSocketProtocol !== void 0) {
          try {
            protocols = subprotocol2.parse(secWebSocketProtocol);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Protocol header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        const secWebSocketExtensions = req.headers["sec-websocket-extensions"];
        const extensions = {};
        if (this.options.perMessageDeflate && secWebSocketExtensions !== void 0) {
          const perMessageDeflate = new PerMessageDeflate2({
            ...this.options.perMessageDeflate,
            isServer: true,
            maxPayload: this.options.maxPayload
          });
          try {
            const offers = extension2.parse(secWebSocketExtensions);
            if (offers[PerMessageDeflate2.extensionName]) {
              perMessageDeflate.accept(offers[PerMessageDeflate2.extensionName]);
              extensions[PerMessageDeflate2.extensionName] = perMessageDeflate;
            }
          } catch (err) {
            const message = "Invalid or unacceptable Sec-WebSocket-Extensions header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        if (this.options.verifyClient) {
          const info = {
            origin: req.headers[`${version === "8" ? "sec-websocket-origin" : "origin"}`],
            secure: !!(req.socket.authorized || req.socket.encrypted),
            req
          };
          if (this.options.verifyClient.length === 2) {
            this.options.verifyClient(info, (verified, code, message, headers) => {
              if (!verified) {
                return abortHandshake(socket, code || 401, message, headers);
              }
              this.completeUpgrade(
                extensions,
                key,
                protocols,
                req,
                socket,
                head,
                cb
              );
            });
            return;
          }
          if (!this.options.verifyClient(info)) return abortHandshake(socket, 401);
        }
        this.completeUpgrade(extensions, key, protocols, req, socket, head, cb);
      }
      /**
       * Upgrade the connection to WebSocket.
       *
       * @param {Object} extensions The accepted extensions
       * @param {String} key The value of the `Sec-WebSocket-Key` header
       * @param {Set} protocols The subprotocols
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @throws {Error} If called more than once with the same socket
       * @private
       */
      completeUpgrade(extensions, key, protocols, req, socket, head, cb) {
        if (!socket.readable || !socket.writable) return socket.destroy();
        if (socket[kWebSocket]) {
          throw new Error(
            "server.handleUpgrade() was called more than once with the same socket, possibly due to a misconfiguration"
          );
        }
        if (this._state > RUNNING) return abortHandshake(socket, 503);
        const digest = createHash("sha1").update(key + GUID).digest("base64");
        const headers = [
          "HTTP/1.1 101 Switching Protocols",
          "Upgrade: websocket",
          "Connection: Upgrade",
          `Sec-WebSocket-Accept: ${digest}`
        ];
        const ws = new this.options.WebSocket(null, void 0, this.options);
        if (protocols.size) {
          const protocol = this.options.handleProtocols ? this.options.handleProtocols(protocols, req) : protocols.values().next().value;
          if (protocol) {
            headers.push(`Sec-WebSocket-Protocol: ${protocol}`);
            ws._protocol = protocol;
          }
        }
        if (extensions[PerMessageDeflate2.extensionName]) {
          const params = extensions[PerMessageDeflate2.extensionName].params;
          const value = extension2.format({
            [PerMessageDeflate2.extensionName]: [params]
          });
          headers.push(`Sec-WebSocket-Extensions: ${value}`);
          ws._extensions = extensions;
        }
        this.emit("headers", headers, req);
        socket.write(headers.concat("\r\n").join("\r\n"));
        socket.removeListener("error", socketOnError);
        ws.setSocket(socket, head, {
          allowSynchronousEvents: this.options.allowSynchronousEvents,
          maxBufferedChunks: this.options.maxBufferedChunks,
          maxFragments: this.options.maxFragments,
          maxPayload: this.options.maxPayload,
          skipUTF8Validation: this.options.skipUTF8Validation
        });
        if (this.clients) {
          this.clients.add(ws);
          ws.on("close", () => {
            this.clients.delete(ws);
            if (this._shouldEmitClose && !this.clients.size) {
              process.nextTick(emitClose, this);
            }
          });
        }
        cb(ws, req);
      }
    };
    module.exports = WebSocketServer2;
    function addListeners(server, map) {
      for (const event of Object.keys(map)) server.on(event, map[event]);
      return function removeListeners() {
        for (const event of Object.keys(map)) {
          server.removeListener(event, map[event]);
        }
      };
    }
    function emitClose(server) {
      server._state = CLOSED;
      server.emit("close");
    }
    function socketOnError() {
      this.destroy();
    }
    function abortHandshake(socket, code, message, headers) {
      message = message || http.STATUS_CODES[code];
      headers = {
        Connection: "close",
        "Content-Type": "text/html",
        "Content-Length": Buffer.byteLength(message),
        ...headers
      };
      socket.once("finish", socket.destroy);
      socket.end(
        `HTTP/1.1 ${code} ${http.STATUS_CODES[code]}\r
` + Object.keys(headers).map((h) => `${h}: ${headers[h]}`).join("\r\n") + "\r\n\r\n" + message
      );
    }
    function abortHandshakeOrEmitwsClientError(server, req, socket, code, message, headers) {
      if (server.listenerCount("wsClientError")) {
        const err = new Error(message);
        Error.captureStackTrace(err, abortHandshakeOrEmitwsClientError);
        server.emit("wsClientError", err, socket, req);
      } else {
        abortHandshake(socket, code, message, headers);
      }
    }
  }
});

// src/app.js
import fs5 from "node:fs";
import path4 from "node:path";
import { fileURLToPath } from "node:url";

// node_modules/ws/wrapper.mjs
var import_stream = __toESM(require_stream(), 1);
var import_extension = __toESM(require_extension(), 1);
var import_permessage_deflate = __toESM(require_permessage_deflate(), 1);
var import_receiver = __toESM(require_receiver(), 1);
var import_sender = __toESM(require_sender(), 1);
var import_subprotocol = __toESM(require_subprotocol(), 1);
var import_websocket = __toESM(require_websocket(), 1);
var import_websocket_server = __toESM(require_websocket_server(), 1);
var wrapper_default = import_websocket.default;

// src/sdk/libs/ulanziApi.js
import EventEmitter from "events";
import { promises as fs } from "fs";

// src/sdk/libs/constants.js
var Events = Object.freeze({
  CONNECTED: "connected",
  CLOSE: "close",
  ERROR: "error",
  ADD: "add",
  RUN: "run",
  PARAMFROMAPP: "paramfromapp",
  PARAMFROMPLUGIN: "paramfromplugin",
  SETACTIVE: "setactive",
  CLEAR: "clear",
  TOAST: "toast",
  STATE: "state",
  SETSTATE: "setState",
  SETIMAGE: "setImage",
  SETTITLE: "setTitle",
  OPENURL: "openurl",
  OPENVIEW: "openview",
  SELECTDIALOG: "selectdialog",
  LOGMESSAGE: "logMessage",
  HOTKEY: "hotkey",
  SHOWALERT: "showAlert",
  SENDTOPROPERTYINSPECTOR: "sendToPropertyInspector",
  SENDTOPLUGIN: "sendToPlugin",
  GETSETTINGS: "getSettings",
  SETSETTINGS: "setSettings",
  DIDRECEIVESETTINGS: "didReceiveSettings",
  SETGLOBALSETTINGS: "setGlobalSettings",
  GETGLOBALSETTINGS: "getGlobalSettings",
  DIDRECEIVEGLOBALSETTINGS: "didReceiveGlobalSettings",
  KEYDOWN: "keydown",
  KEYUP: "keyup",
  DIALEDOWN: "dialdown",
  DIALEUP: "dialup",
  DIALROTATE: "dialrotate",
  SETFEEDBACKLAYOUT: "setFeedbackLayout",
  SETFEEDBACK: "setFeedback"
});
var SocketErrors = {
  DEFAULT: "closed *****"
};

// src/sdk/libs/utils.js
var UlanziUtils = class {
  /**
   * 获取表单数据
   * Returns the value from a form using the form controls name property
   * @param {Element | string} form
   * @returns
   */
  getFormValue(form) {
    if (typeof form === "string") {
      form = document.querySelector(form);
    }
    const elements = form?.elements;
    if (!elements) {
      console.error("Could not find form!");
    }
    const formData = new FormData(form);
    let formValue = {};
    formData.forEach((value, key) => {
      if (!Reflect.has(formValue, key)) {
        formValue[key] = value;
        return;
      }
      if (!Array.isArray(formValue[key])) {
        formValue[key] = [formValue[key]];
      }
      formValue[key].push(value);
    });
    return formValue;
  }
  /**
   * 重载表单数据
   * Sets the value of form controls using their name attribute and the jsn object key
   * @param {*} jsn
   * @param {Element | string} form
   */
  setFormValue(jsn, form) {
    if (!jsn) {
      return;
    }
    if (typeof form === "string") {
      form = document.querySelector(form);
    }
    const elements = form?.elements;
    if (!elements) {
      console.error("Could not find form!");
    }
    Array.from(elements).filter((element) => element?.name).forEach((element) => {
      const { name, type } = element;
      const value = name in jsn ? jsn[name] : null;
      const isCheckOrRadio = type === "checkbox" || type === "radio";
      if (value === null) return;
      if (isCheckOrRadio) {
        const isSingle = value === element.value;
        if (isSingle || Array.isArray(value) && value.includes(element.value)) {
          element.checked = true;
        }
      } else {
        element.value = value ?? "";
      }
    });
  }
  /**
   * 防抖
   * This provides a slight delay before processing rapid events
   * @param {function} fn
   * @param {number} wait - delay before processing function (recommended time 150ms)
   * @returns
   */
  debounce(fn, wait = 150) {
    let timeoutId = null;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        fn.apply(null, args);
      }, wait);
    };
  }
  /**
     * JSON.parse优化
   * parse json
   * @param {string} jsonString
   * @returns {object} json
  */
  parseJson(jsonString) {
    if (typeof jsonString === "object") return jsonString;
    try {
      const o = JSON.parse(jsonString);
      if (o && typeof o === "object") {
        return o;
      }
    } catch (e) {
    }
    return false;
  }
  /**
    * 获取随机时间戳
    */
  joinTimestamp() {
    const now = (/* @__PURE__ */ new Date()).getTime();
    return { _t: now };
  }
  /**
    * 适配语言环境
    */
  adaptLanguage(ln) {
    let userLanguage = ln;
    if (ln.indexOf("zh") == 0) {
      if (ln.indexOf("CN") > -1) {
        userLanguage = "zh_CN";
      } else {
        userLanguage = "zh_HK";
      }
    } else if (ln.indexOf("en") == 0) {
      userLanguage = "en";
    } else if (userLanguage.indexOf("-") !== -1) {
      userLanguage = userLanguage.replace(/-/g, "_");
    }
    return userLanguage;
  }
  /**
    * 获取插件根目录路径
    */
  getPluginPath() {
    const currentFilePath = process.argv[1];
    let split_tag = "/";
    if (currentFilePath.indexOf("\\") > -1) {
      split_tag = "\\";
    }
    const pathArr = currentFilePath.split(split_tag);
    const idx = pathArr.findIndex((f) => f.endsWith("ulanziPlugin"));
    const __folderpath = `${pathArr.slice(0, idx + 1).join("/")}`;
    return __folderpath;
  }
  // 获取运行环境系统类型
  getSystemType() {
    return process.platform === "win32" ? "windows" : "mac";
  }
  getProperty(obj, dotSeparatedKeys, defaultValue) {
    if (arguments.length > 1 && typeof dotSeparatedKeys !== "string") return void 0;
    if (typeof obj !== "undefined" && typeof dotSeparatedKeys === "string") {
      const pathArr = dotSeparatedKeys.split(".");
      pathArr.forEach((key, idx, arr) => {
        if (typeof key === "string" && key.includes("[")) {
          try {
            const pos = /\[([^)]+)\]/.exec(key)[1];
            const posLen = pos.length;
            arr.splice(idx + 1, 0, Number(pos));
            arr[idx] = key.slice(0, -2 - posLen);
          } catch (e) {
          }
        }
      });
      obj = pathArr.reduce((o, key) => o && o[key] !== "undefined" ? o[key] : void 0, obj);
    }
    return obj === void 0 ? defaultValue : obj;
  }
  getProp(jsn, str, defaultValue = {}, sep = ".") {
    const arr = str.split(sep);
    return arr.reduce((obj, key) => obj && obj.hasOwnProperty(key) ? obj[key] : defaultValue, jsn);
  }
  /**
   * Logs a message 
   * @param {any} msg
   */
  log(...msg) {
    console.log(`[${(/* @__PURE__ */ new Date()).toLocaleString("zh-CN", { hour12: false })}]`, ...msg);
  }
  /**
   * Logs a warning message 
   */
  warn(...msg) {
    console.warn(`[${(/* @__PURE__ */ new Date()).toLocaleString("zh-CN", { hour12: false })}]`, ...msg);
  }
  /**
   * Logs an error message
  */
  error(...msg) {
    console.error(`[${(/* @__PURE__ */ new Date()).toLocaleString("zh-CN", { hour12: false })}]`, ...msg);
  }
};
var Utils = new UlanziUtils();
var utils_default = Utils;

// src/sdk/libs/ulanziApi.js
var UlanziApi = class extends EventEmitter {
  constructor() {
    super();
    this.key = "";
    this.uuid = "";
    this.actionid = "";
    this.websocket = null;
  }
  connect(uuid, port = 3906, address = "127.0.0.1") {
    const [argv_address, argv_port, argv_language] = process.argv.splice(2);
    this.address = argv_address || address;
    this.port = argv_port || port;
    this.language = utils_default.adaptLanguage(argv_language || "en");
    this.uuid = uuid;
    if (this.websocket) {
      this.websocket.close();
      this.websocket = null;
    }
    const isMain = this.uuid.split(".").length == 4;
    this.websocket = new wrapper_default(`ws://${this.address}:${this.port}`);
    this.websocket.onopen = () => {
      utils_default.log(`[ULANZIDECK] MAIN WEBSOCKET OPEN: ${this.uuid}`);
      const json = {
        code: 0,
        cmd: Events.CONNECTED,
        uuid: this.uuid
      };
      this.websocket.send(JSON.stringify(json));
      this.emit(Events.CONNECTED, {});
      if (!isMain) {
      }
    };
    this.websocket.onerror = (evt) => {
      const error = `[ULANZIDECK] MAIN WEBSOCKET ERROR: ${JSON.stringify(
        evt
      )}, ${JSON.stringify(evt.data)}, ${SocketErrors[evt?.code || "DEFAULT"]}`;
      utils_default.warn(error);
      this.emit(Events.ERROR, error);
    };
    this.websocket.onclose = (evt) => {
      utils_default.warn(
        `[ULANZIDECK] MAIN WEBSOCKET CLOSED: ${this.uuid}, ${SocketErrors[evt?.code || "DEFAULT"]}`
      );
      this.emit(Events.CLOSE);
    };
    this.websocket.onmessage = (evt) => {
      utils_default.log("[ULANZIDECK] MAIN WEBSOCKET MESSGE ");
      const data = evt?.data ? JSON.parse(evt.data) : null;
      utils_default.log(
        `[ULANZIDECK] MAIN WEBSOCKET MESSGE DATA: ${this.uuid}, ${JSON.stringify(data)}`
      );
      if (!data || typeof data.code !== "undefined" && data.cmdType !== "REQUEST")
        return;
      utils_default.log("[ULANZIDECK] MAIN WEBSOCKET MESSGE IN");
      if (!this.key && data.uuid == this.uuid && data.key) {
        this.key = data.key;
      }
      if (!this.actionid && data.uuid == this.uuid && data.actionid) {
        this.actionid = data.actionid;
      }
      if (isMain) {
        this.send(data.cmd, {
          code: 0,
          ...data
        });
      }
      if (data.cmd == "clear") {
        if (data.param) {
          for (let i = 0; i < data.param.length; i++) {
            const context = this.encodeContext(data.param[i]);
            data.param[i].context = context;
          }
        }
      } else {
        const context = this.encodeContext(data);
        data.context = context;
      }
      this.emit(data.cmd, data);
    };
  }
  /**
   * 本地化
   */
  async localizeUI() {
    if (!this.localization) {
      try {
        const filePath = `${utils_default.getPluginPath()}/${this.language}.json`;
        const data = await fs.readFile(filePath, "utf8");
        const localJson = JSON.parse(data);
        this.localization = localJson["Localization"] ?? null;
      } catch (e) {
        utils_default.warn(`[ULANZIDECK] No FILE found to localize ${this.language}`);
      }
    }
  }
  t(key) {
    return this.localization && this.localization[key] || key;
  }
  /**
   * 创建唯一值
   */
  encodeContext(jsn) {
    return jsn.uuid + "___" + jsn.key + "___" + jsn.actionid;
  }
  /**
   * 解构唯一值
   */
  decodeContext(context) {
    const de_ctx = context.split("___");
    return {
      uuid: de_ctx[0],
      key: de_ctx[1],
      actionid: de_ctx[2]
    };
  }
  /**
   * Send JSON params to StreamDeck
   * @param {string} cmd
   * @param {object} params
   */
  send(cmd, params) {
    console.warn(`[ULANZIDECK] send:  ${JSON.stringify({
      cmd,
      uuid: this.uuid,
      key: this.key,
      actionid: this.actionid,
      ...params
    })}`);
    this.websocket && this.websocket.readyState === wrapper_default.OPEN && this.websocket.send(
      JSON.stringify({
        cmd,
        uuid: this.uuid,
        key: this.key,
        actionid: this.actionid,
        ...params
      })
    );
  }
  /**
   * 向上位机发送配置参数
   * @param {object} settings 必传 | 配置参数
   * @param {object} context 可选 | 唯一id。非必传，由action页面发出时可以不传，由主服务发出必传
   */
  sendParamFromPlugin(settings, context) {
    const { uuid, key, actionid } = context ? this.decodeContext(context) : {};
    this.send(Events.PARAMFROMPLUGIN, {
      uuid: uuid || this.uuid,
      key: key || this.key,
      actionid: actionid || this.actionid,
      param: settings
    });
  }
  /**
   * 请求上位机使⽤浏览器打开url
   * @param {string} url 必传 | 直接远程地址和本地地址，⽀持打开插件根⽬录下的url链接（以/ ./ 起始的链接）。
   *                           只能是基本路径，不能带参数，需要带参数请设置在param值里面
   * @param {local} boolean 可选 | 若为本地地址为true
   * @param {object} param 可选 | 路径的参数值
   */
  openUrl(url, local, param) {
    this.send(Events.OPENURL, {
      url,
      local: local ? true : false,
      param: param ? param : null
    });
  }
  /**
   * 请求上位机机显⽰弹窗；弹窗后，test.html需要主动关闭，测试到window.close()可以通知弹窗关闭
   *  @param {string} url 必传 | 本地html路径，只能是基本路径，不能带参数，需要带参数请设置在param值里面
   * @param {string} width 可选 | 窗口宽度，默认200
   * @param {string} height 可选 | 窗口高度，默认200
   * @param {string} x 可选 | 窗口x坐标，不传值默认居中
   * @param {string} y 可选 | 窗口y坐标，不传值默认居中
   * @param {object} param 可选 | 路径的参数值
   */
  openView(url, width = 200, height = 200, x, y, param) {
    const params = {
      url,
      width,
      height
    };
    if (x) {
      params.x = x;
    }
    if (y) {
      params.y = y;
    }
    if (param) {
      params.param = param;
    }
    this.send(Events.OPENVIEW, params);
  }
  /**
   * 请求上位机弹出Toast消息提⽰
   *  @param {string} msg 必传 | 窗口级消息提示
   */
  toast(msg) {
    this.send(Events.TOAST, {
      msg
    });
  }
  /**
   * 请求上位机弹出快捷键
   *  @param {string} key 必传 | 快捷键
   */
  hotkey(key) {
    this.send(Events.HOTKEY, {
      keylist: key
    });
  }
  /**
   * 请求上位机弹出日志消息提⽰
   *  @param {string} msg 必传 | 保存到插件UUID.txt中
   *  @param {string} level 可选 | 日志级别 info|debug|warn|error
   */
  logMessage(msg, level) {
    this.send(Events.LOGMESSAGE, {
      message: msg,
      level: level || "info"
    });
  }
  /**
   *  主服务发出，上位机透传参数到action页面，此透传参数上位机不保存
   *  @param {object} settings 必传 | 设置
   *  @param {string} context 必传 | 唯一id，需要指定发送到哪个action
   */
  sendToPropertyInspector(settings, context) {
    const { uuid, key, actionid } = context ? this.decodeContext(context) : {};
    this.send(Events.SENDTOPROPERTYINSPECTOR, {
      uuid,
      key,
      actionid,
      payload: settings
    });
  }
  /**
   *  action页面发出，上位机透传参数到主服务，此透传参数上位机不保存
   *  @param {object} settings 必传 | 设置
   */
  sendToPlugin(settings) {
    this.send(Events.SENDTOPLUGIN, {
      uuid: this.uuid,
      key: this.key,
      actionid: this.actionid,
      payload: settings
    });
  }
  /**
   * 请求上位机在按键上显示错误提示
   *  @param {string} context 可选 | 唯一id。非必传，由action页面发出时可以不传，由主服务发出必传
   */
  showAlert(context) {
    const { uuid, key, actionid } = context ? this.decodeContext(context) : {};
    this.send(Events.SHOWALERT, {
      uuid: uuid || this.uuid,
      key: key || this.key,
      actionid: actionid || this.actionid
    });
  }
  /**
   * 请求上位机发送已保存的参数，上位机接收后会触发didReceiveSettings事件转发至另一端
   *  @param {string} context 可选 | 唯一id。非必传，由action页面发出时可以不传，由主服务发出必传
   */
  getSettings(context) {
    const { uuid, key, actionid } = context ? this.decodeContext(context) : {};
    this.send(Events.GETSETTINGS, {
      uuid: uuid || this.uuid,
      key: key || this.key,
      actionid: actionid || this.actionid
    });
  }
  /**
   * 主动向上位机保存参数，上位机接收后会触发didReceiveSettings事件转发至另一端
   *  @param {object} settings 必传 | 配置参数
   *  @param {string} context 可选 | 唯一id。非必传，由action页面发出时可以不传，由主服务发出必传
   */
  setSettings(settings, context) {
    console.warn("===---setSettings:", JSON.stringify(settings), context);
    const { uuid, key, actionid } = context ? this.decodeContext(context) : {};
    this.send(Events.SETSETTINGS, {
      uuid: uuid || this.uuid,
      key: key || this.key,
      actionid: actionid || this.actionid,
      settings
    });
  }
  /**
  * 请求上位机发送已保存的全局参数，上位机接收后会触发didReceiveGlobalSettings事件转发至另一端
  *  @param {string} context 可选 | 唯一id。非必传，由action页面发出时可以不传，由主服务发出必传
  */
  getGlobalSettings(context) {
    const { uuid, key, actionid } = context ? this.decodeContext(context) : {};
    this.send(Events.GETGLOBALSETTINGS, {
      uuid: uuid || this.uuid,
      key: key || this.key,
      actionid: actionid || this.actionid
    });
  }
  /**
   * 主动向上位机保存参数，上位机接收后会触发didReceiveGlobalSettings事件转发至另一端
   *  @param {object} settings 必传 | 配置参数
   *  @param {string} context 可选 | 唯一id。非必传，由action页面发出时可以不传，由主服务发出必传
   */
  setGlobalSettings(settings, context) {
    const { uuid, key, actionid } = context ? this.decodeContext(context) : {};
    this.send(Events.SETGLOBALSETTINGS, {
      uuid: uuid || this.uuid,
      key: key || this.key,
      actionid: actionid || this.actionid,
      settings
    });
  }
  /**
   * 请求上位机弹出选择对话框:选择文件
   *  @param {string} filter 可选 | 文件过滤器。筛选文件的类型，例如 "filter": "image(*.jpg *.png *.gif)" 或者 筛选文件 file(*.txt *.json) 等
   * 该请求的选择结果请通过 onSelectdialog 事件接收
   */
  selectFileDialog(filter) {
    this.send(Events.SELECTDIALOG, {
      type: "file",
      filter
    });
  }
  /**
   * 请求上位机弹出选择对话框:选择文件夹
   * 该请求的选择结果请通过 onSelectdialog 事件接收
   */
  selectFolderDialog() {
    this.send(Events.SELECTDIALOG, {
      type: "folder"
    });
  }
  /**
   * Set the active state for an action instance.
   * @param {string} context Required | Target action context
   * @param {number} state Required | State index from manifest.json
   */
  setState(context, state) {
    const { uuid, key, actionid } = this.decodeContext(context);
    this.send(Events.SETSTATE, {
      param: { uuid, key, actionid, state }
    });
  }
  /**
   * Set runtime images for an action instance.
   * @param {string} context Required | Target action context
   * @param {object} options Required | Protocol fields: isDefault, icons, or clear
   */
  setImage(context, options) {
    const { uuid, key, actionid } = this.decodeContext(context);
    this.send(Events.SETIMAGE, {
      param: { uuid, key, actionid, ...options || {} }
    });
  }
  /**
   * Set the title for an action instance.
   * @param {string} context Required | Target action context
   * @param {string} text Required | Title text
   */
  setTitle(context, text) {
    const { uuid, key, actionid } = this.decodeContext(context);
    this.send(Events.SETTITLE, {
      param: { uuid, key, actionid, text }
    });
  }
  /**
   * Set a built-in encoder feedback layout.
   * Custom layout files are not supported by protocol V3.1.0.
   * @param {string} context Required | Target encoder action context
   * @param {string} layout Required | Built-in layout identifier, such as $UA1
   */
  setFeedbackLayout(context, layout) {
    const { uuid, key, actionid } = this.decodeContext(context);
    this.send(Events.SETFEEDBACKLAYOUT, { uuid, key, actionid, layout });
  }
  /**
   * Update elements in the current encoder feedback layout.
   * @param {string} context Required | Target encoder action context
   * @param {object} layout Required | Layout element values keyed by element name
   */
  setFeedback(context, layout) {
    const { uuid, key, actionid } = this.decodeContext(context);
    this.send(Events.SETFEEDBACK, { uuid, key, actionid, layout });
  }
  /**
   * 设置图标-使⽤配置⾥的图标列表编号，请对照manifest.json
   * @param {string} context 必传 |唯一id,每个message里面common库会自动拼接给出
   * @param {number} state 必传 | 图标列表编号，
   * @param {string} text 可选 | icon是否显示文字
   */
  setStateIcon(context, state, text) {
    const { uuid, key, actionid } = this.decodeContext(context);
    this.send(Events.STATE, {
      param: {
        statelist: [
          {
            uuid,
            key,
            actionid,
            type: 0,
            state,
            textData: text || "",
            showtext: text ? true : false
          }
        ]
      }
    });
  }
  /**
   * 设置图标-使⽤⾃定义图标
   * @param {string} context 必传 |唯一id,每个message里面common库会自动拼接给出
   * @param {string} data 必传 | base64格式的icon
   * @param {string} text 可选 | icon是否显示文字
   */
  setBaseDataIcon(context, data, text) {
    const { uuid, key, actionid } = this.decodeContext(context);
    this.send(Events.STATE, {
      param: {
        statelist: [
          {
            uuid,
            key,
            actionid,
            type: 1,
            data,
            textData: text || "",
            showtext: text ? true : false
          }
        ]
      }
    });
  }
  /**
   * 设置图标-使⽤本地图片文件
   * @param {string} context 必传 |唯一id,每个message里面common库会自动拼接给出
   * @param {string} path  必传 | 本地图片路径，⽀持打开插件根⽬录下的url链接（以/ ./ 起始的链接）
   * @param {string} text 可选 | icon是否显示文字
   */
  setPathIcon(context, path5, text) {
    const { uuid, key, actionid } = this.decodeContext(context);
    this.send(Events.STATE, {
      param: {
        statelist: [
          {
            uuid,
            key,
            actionid,
            type: 2,
            path: path5,
            textData: text || "",
            showtext: text ? true : false
          }
        ]
      }
    });
  }
  /**
   * 设置图标-使⽤⾃定义的动图
   * @param {string} context 必传 |唯一id,每个message里面common库会自动拼接给出
   * @param {string} gifdata  必传 | ⾃定义gif的base64编码数据
   * @param {string} text 可选 | icon是否显示文字
   */
  setGifDataIcon(context, gifdata, text) {
    const { uuid, key, actionid } = this.decodeContext(context);
    this.send(Events.STATE, {
      param: {
        statelist: [
          {
            uuid,
            key,
            actionid,
            type: 3,
            gifdata,
            textData: text || "",
            showtext: text ? true : false
          }
        ]
      }
    });
  }
  /**
   * 设置图标-使⽤本地gif⽂件
   * @param {string} context 必传 |唯一id,每个message里面common库会自动拼接给出，
   * @param {string} gifdata  必传 | 本地gif图片路径，⽀持打开插件根⽬录下的url链接（以/ ./ 起始的链接）
   * @param {string} text 可选 | icon是否显示文字
   */
  setGifPathIcon(context, gifpath, text) {
    const { uuid, key, actionid } = this.decodeContext(context);
    this.send(Events.STATE, {
      param: {
        statelist: [
          {
            uuid,
            key,
            actionid,
            type: 4,
            gifpath,
            textData: text || "",
            showtext: text ? true : false
          }
        ]
      }
    });
  }
  /**
   * 监听socket连接事件
   * @param {import('../apiTypes.d.ts').OnConnected} fn
   */
  onConnected(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the connected event is required for onConnected."
      );
    }
    this.on(Events.CONNECTED, (jsn) => fn(jsn));
    return this;
  }
  /**
   * 监听socket断开事件
   * @param {import('../apiTypes.d.ts').OnClose} fn
   */
  onClose(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the close event is required for onClose."
      );
    }
    this.on(Events.CLOSE, (jsn) => fn(jsn));
    return this;
  }
  /**
   * 监听socket错误事件
   * @param {import('../apiTypes.d.ts').OnError} fn
   */
  onError(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the error event is required for onError."
      );
    }
    this.on(Events.ERROR, (jsn) => fn(jsn));
    return this;
  }
  /**
   * 接收上位机事件：add
   * @param {import('../apiTypes.d.ts').OnCmdAddResp} fn
   */
  onAdd(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the add event is required for onAdd."
      );
    }
    this.on(Events.ADD, (jsn) => fn(jsn));
    return this;
  }
  /**
   * 接收上位机事件：paramfromapp
   * @param {import('../apiTypes.d.ts').OnCmdParamFromAppResp} fn
   */
  onParamFromApp(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the paramfromapp event is required for onParamFromApp."
      );
    }
    this.on(Events.PARAMFROMAPP, (jsn) => fn(jsn));
    return this;
  }
  /**
   * 接收上位机事件：paramfromplugin
   * @param {import('../apiTypes.d.ts').OnCmdParamFromPluginResp} fn
   */
  onParamFromPlugin(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the paramfromplugin event is required for onParamFromPlugin."
      );
    }
    this.on(Events.PARAMFROMPLUGIN, (jsn) => fn(jsn));
    return this;
  }
  /**
   * 接收上位机事件：run
   * @param {import('../apiTypes.d.ts').OnCmdRunResp} fn
   */
  onRun(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the run event is required for onRun."
      );
    }
    this.on(Events.RUN, (jsn) => fn(jsn));
    return this;
  }
  /**
   * 接收上位机事件：setactive
   * @param {import('../apiTypes.d.ts').OnCmdSetActiveResp} fn
   */
  onSetActive(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the setactive event is required for onSetActive."
      );
    }
    this.on(Events.SETACTIVE, (jsn) => fn(jsn));
    return this;
  }
  /**
   * 接收上位机事件：clear
   * @param {import('../apiTypes.d.ts').OnCmdClearResp} fn
   */
  onClear(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the clear event is required for onClear."
      );
    }
    this.on(Events.CLEAR, (jsn) => fn(jsn));
    return this;
  }
  /**
   * 接收上位机事件：返回选择弹窗结果
   * @param {import('../apiTypes.d.ts').OnCmdSelectDialogResp} fn
   */
  onSelectdialog(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the selectdialog event is required for onSelectdialog."
      );
    }
    this.on(Events.SELECTDIALOG, (jsn) => fn(jsn));
    return this;
  }
  /**
   * 接收上位机事件：didReceiveSettings, 接受上位机保存的参数
   */
  onDidReceiveSettings(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the didReceiveSettings event is required for onDidReceiveSettings."
      );
    }
    this.on(Events.DIDRECEIVESETTINGS, (jsn) => fn(jsn));
    return this;
  }
  /**
  * didReceiveGlobalSettings, 接受全局设置的参数
  */
  onDidReceiveGlobalSettings(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the didReceiveGlobalSettings event is required for onDidReceiveGlobalSettings."
      );
    }
    this.on(Events.DIDRECEIVEGLOBALSETTINGS, (jsn) => fn(jsn));
    return this;
  }
  /**
  * 
  * 接收 主服务发给功能页的透传参数事件
  */
  onSendToPropertyInspector(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the sendToPropertyInspector event is required for onSendToPropertyInspector."
      );
    }
    this.on(Events.SENDTOPROPERTYINSPECTOR, (jsn) => fn(jsn));
    return this;
  }
  /**
   * 
   * 接收 功能页发给主服务的透传参数事件
   */
  onSendToPlugin(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the sendToPlugin event is required for onSendToPlugin."
      );
    }
    this.on(Events.SENDTOPLUGIN, (jsn) => fn(jsn));
    return this;
  }
  /**
   * 接收上位机事件：keydown, 接收上位机按键按下事件
   */
  onKeyDown(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the keydown event is required for onKeyDown."
      );
    }
    this.on(Events.KEYDOWN, (jsn) => fn(jsn));
    return this;
  }
  /**
   * 接收上位机事件：keyup, 接收上位机按键松开事件
   */
  onKeyUp(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the keyup event is required for onKeyUp."
      );
    }
    this.on(Events.KEYUP, (jsn) => fn(jsn));
    return this;
  }
  /**
   * 接收上位机事件：dialdown, 接收上位机旋钮按下事件
   */
  onDialDown(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the dialdown event is required for onDialDown."
      );
    }
    this.on(Events.DIALEDOWN, (jsn) => fn(jsn));
    return this;
  }
  /**
   * 接收上位机事件：dialup, 接收上位机旋钮松开事件
   */
  onDialUp(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the dialup event is required for onDialUp."
      );
    }
    this.on(Events.DIALEUP, (jsn) => fn(jsn));
    return this;
  }
  /**
   * 接收上位机事件：dialrotate, 接收上位机旋钮向左旋转事件
   */
  onDialRotateLeft(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the dialrotate left event is required for onDialRotateLeft."
      );
    }
    this.on(Events.DIALROTATE, (jsn) => {
      if (jsn.rotateEvent === "left") {
        fn(jsn);
      }
    });
    return this;
  }
  /**
   * 接收上位机事件：dialrotate, 接收上位机旋钮向右旋转事件
   */
  onDialRotateRight(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the dialrotate right event is required for onDialRotateRight."
      );
    }
    this.on(Events.DIALROTATE, (jsn) => {
      if (jsn.rotateEvent === "right") {
        fn(jsn);
      }
    });
    return this;
  }
  /**
   * 接收上位机事件：dialrotate, 接收上位机旋钮按住向左旋转事件
   */
  onDialRotateHoldLeft(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the dialrotate hold-left event is required for onDialRotateHoldLeft."
      );
    }
    this.on(Events.DIALROTATE, (jsn) => {
      if (jsn.rotateEvent === "hold-left") {
        fn(jsn);
      }
    });
    return this;
  }
  /**
   * 接收上位机事件：dialrotate, 接收上位机旋钮按住向右旋转事件
   */
  onDialRotateHoldRight(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the dialrotate hold-right event is required for onDialRotateHoldRight."
      );
    }
    this.on(Events.DIALROTATE, (jsn) => {
      if (jsn.rotateEvent === "hold-right") {
        fn(jsn);
      }
    });
    return this;
  }
  /**
   * 接收上位机事件：dialrotate, 接收上位机旋钮旋转事件
   */
  onDialRotate(fn) {
    if (!fn) {
      utils_default.error(
        "A callback function for the dialrotate event is required for onDialRotate."
      );
    }
    this.on(Events.DIALROTATE, (jsn) => fn(jsn));
    return this;
  }
};

// src/render.js
var COR = {
  FUNDO: "#1F1E1C",
  TERRA: "#D97757",
  CREME: "#F0EEE6",
  CINZA: "#8A8578",
  TIJOLO: "#C8553D",
  TRILHO: "#3A3733",
  OCIOSO: "#2B2A27"
};
var FONTE = "JetBrains Mono, Menlo, Consolas, monospace";
var esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function texto(t, cor, { y = 124, tam, peso = 700, x = 72, anchor = "middle", cru = false } = {}) {
  const n = String(t).length;
  if (!tam) tam = n <= 7 ? 19 : n <= 9 ? 17 : n <= 11 ? 15 : 13;
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${FONTE}" font-size="${tam}" font-weight="${peso}" fill="${cor}">${cru ? t : esc(t)}</text>`;
}
function linha(d, cor, w = 8) {
  return `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function tecla(corpo, fundo = COR.FUNDO, borda = null, bordaW = 4) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 144" width="196" height="196"><rect width="144" height="144" rx="24" fill="${fundo}"/>`;
  if (borda) {
    const o = bordaW / 2 + 3;
    s += `<rect x="${o}" y="${o}" width="${144 - 2 * o}" height="${144 - 2 * o}" rx="${24 - o / 2}" fill="none" stroke="${borda}" stroke-width="${bordaW}"/>`;
  }
  return s + corpo + "</svg>";
}
function curto(t, max) {
  t = String(t || "");
  return t.length > max ? t.slice(0, max - 1) + "\u2026" : t;
}
var ESTADOS = {
  trabalhando: { fundo: COR.TERRA, cor: COR.CREME, rotulo: "trabalhando", glifo: "cursor" },
  esperando: { fundo: COR.FUNDO, cor: COR.TERRA, rotulo: "sua vez", glifo: "pergunta", borda: COR.TERRA },
  pronto: { fundo: COR.CREME, cor: COR.FUNDO, rotulo: "pronto", glifo: "check" },
  compactando: { fundo: COR.FUNDO, cor: COR.CINZA, rotulo: "compactando", glifo: "compactar" },
  erro: { fundo: COR.TIJOLO, cor: COR.CREME, rotulo: "erro", glifo: "exclamacao" },
  ociosa: { fundo: COR.OCIOSO, cor: COR.CINZA, rotulo: "ociosa", glifo: "cursor" },
  ocioso: { fundo: COR.OCIOSO, cor: COR.CINZA, rotulo: "sem sess\xE3o", glifo: "cursor" },
  configurar: { fundo: COR.OCIOSO, cor: COR.TERRA, rotulo: "conectar", glifo: "plugue" }
};
function glifo(nome, cor, quadro2) {
  switch (nome) {
    case "cursor": {
      const cursor = quadro2 % 2 === 0 ? `<rect x="78" y="42" width="20" height="46" rx="3" fill="${cor}"/>` : "";
      return texto("&gt;", cor, { y: 86, tam: 56, x: 36, anchor: "start", cru: true }) + cursor;
    }
    case "pergunta":
      return texto("?", cor, { y: 88, tam: 64 });
    case "check":
      return linha("M40 62 L62 84 L104 40", cor, 10);
    case "compactar":
      return linha("M44 34 L72 52 L100 34 M44 92 L72 74 L100 92", cor);
    case "exclamacao":
      return linha("M72 34 V70", cor, 11) + `<circle cx="72" cy="88" r="7" fill="${cor}"/>`;
    case "plugue":
      return linha("M58 30 V46 M86 30 V46", cor) + linha("M48 46 H96 V62 A24 24 0 0 1 48 62 Z", cor) + linha("M72 86 V98", cor);
    default:
      return "";
  }
}
function status(estado2, { projeto = "", esperando = 0, quadro: quadro2 = 0 } = {}) {
  const e = ESTADOS[estado2] || ESTADOS.ocioso;
  const borda = e.borda && quadro2 % 2 === 1 ? null : e.borda;
  let corpo = glifo(e.glifo, e.cor, estado2 === "trabalhando" ? quadro2 : 0);
  const corRotulo = estado2 === "esperando" ? COR.CREME : e.cor;
  corpo += texto(e.rotulo, corRotulo, { tam: e.rotulo.length > 8 ? 15 : 18 });
  const badge = esperando > 1;
  const corProjeto = estado2 === "pronto" ? "#5C5850" : estado2 === "trabalhando" ? "#FBE3D8" : COR.CINZA;
  if (projeto) corpo += texto(curto(projeto, badge ? 11 : 15), corProjeto, { y: 26, tam: 12, peso: 500, x: badge ? 58 : 72 });
  if (badge) {
    corpo += `<circle cx="118" cy="26" r="15" fill="${estado2 === "pronto" ? COR.FUNDO : COR.CREME}"/>`;
    corpo += texto(String(Math.min(esperando, 9)), estado2 === "pronto" ? COR.CREME : COR.FUNDO, { x: 118, y: 32, tam: 17 });
  }
  return tecla(corpo, e.fundo, borda, 8);
}
function tempoAte(ms, agora = Date.now()) {
  if (!ms) return "";
  let s = Math.max(0, Math.round((ms - agora) / 1e3));
  const d = Math.floor(s / 86400);
  s -= d * 86400;
  const h = Math.floor(s / 3600);
  s -= h * 3600;
  const m = Math.floor(s / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h${String(m).padStart(2, "0")}`;
  return `${m}min`;
}
function uso(janela2, pct, reseta, motivo = "sem dados") {
  if (pct === null || pct === void 0) {
    return tecla(texto(janela2, COR.CINZA, { y: 34, tam: 17, x: 20, anchor: "start" }) + texto("--", COR.CINZA, { y: 78, tam: 40 }) + `<rect x="20" y="90" width="104" height="10" rx="5" fill="${COR.TRILHO}"/>` + texto(motivo || "sem dados", motivo && motivo !== "sem dados" && motivo !== "buscando" ? COR.TERRA : COR.CINZA, { y: 128, tam: 15, peso: 500 }));
  }
  const p = Math.max(0, Math.min(100, Math.round(pct)));
  const cor = p >= 80 ? COR.TIJOLO : COR.TERRA;
  const w = Math.max(p > 0 ? 10 : 0, Math.round(104 * p / 100));
  return tecla(texto(janela2, COR.CINZA, { y: 34, tam: 17, x: 20, anchor: "start" }) + texto(`${p}%`, COR.CREME, { y: 78, tam: 40 }) + `<rect x="20" y="90" width="104" height="10" rx="5" fill="${COR.TRILHO}"/>` + (w ? `<rect x="20" y="90" width="${w}" height="10" rx="5" fill="${cor}"/>` : "") + (reseta ? texto(`\u21BA ${reseta}`, COR.CINZA, { y: 128, tam: 16, peso: 500 }) : ""));
}
var mil = (n) => n >= 1e6 ? `${(n / 1e6).toFixed(1).replace(/\.0$/, "")}M` : `${Math.round(n / 1e3)}k`;
function contexto(pct, rotulo = "contexto", tokens = null) {
  const trilho = `<circle cx="72" cy="60" r="34" fill="none" stroke="${COR.TRILHO}" stroke-width="10"/>`;
  if (pct === null || pct === void 0) {
    return tecla(trilho + texto("--", COR.CINZA, { y: 68, tam: 22 }) + texto(curto(rotulo, 12), COR.CINZA, { y: 126, tam: 16 }));
  }
  const p = Math.max(0, Math.min(100, Math.round(pct)));
  const cor = p >= 80 ? COR.TIJOLO : COR.TERRA;
  let arco = "";
  if (p >= 100) {
    arco = `<circle cx="72" cy="60" r="34" fill="none" stroke="${cor}" stroke-width="10"/>`;
  } else if (p > 0) {
    const a = 2 * Math.PI * p / 100;
    const x = (72 + 34 * Math.sin(a)).toFixed(1), y = (60 - 34 * Math.cos(a)).toFixed(1);
    arco = `<path d="M72 26 A34 34 0 ${p > 50 ? 1 : 0} 1 ${x} ${y}" fill="none" stroke="${cor}" stroke-width="10" stroke-linecap="round"/>`;
  }
  const centro = tokens ? texto(`${p}%`, COR.CREME, { y: 62, tam: 20 }) + texto(mil(tokens), COR.CINZA, { y: 78, tam: 12, peso: 500 }) : texto(`${p}%`, COR.CREME, { y: 68, tam: 22 });
  return tecla(trilho + arco + centro + texto(curto(rotulo, 14), COR.CREME, { y: 126, tam: 14 }));
}
function comando(partes, i, n, destaque = false) {
  const [a, b] = partes.length > 1 ? partes : [partes[0], ""];
  const maior = Math.max(a.length, b.length);
  const tam = Math.min(54, Math.floor(130 / (0.6 * maior)));
  let corpo = texto(a, COR.CREME, { y: b ? 62 : 80, tam }) + (b ? texto(b, COR.TERRA, { y: 62 + Math.round(tam * 0.95), tam }) : "");
  const passo = 12, x0 = 72 - (n - 1) * passo / 2;
  for (let k = 0; k < n; k++) corpo += `<circle cx="${x0 + k * passo}" cy="128" r="${k === i ? 4 : 2.5}" fill="${k === i ? COR.TERRA : COR.TRILHO}"/>`;
  return tecla(corpo, destaque ? "#2E2B27" : COR.FUNDO, destaque ? COR.TERRA : null);
}
var paraDataUrl = (svg) => "data:image/svg+xml;base64," + Buffer.from(svg, "utf8").toString("base64");
function apagada(svg, aviso) {
  const ini = svg.indexOf(">", svg.indexOf("<svg")) + 1;
  const fim = svg.lastIndexOf("</svg>");
  const fundo = svg.slice(ini, fim).match(/^<rect[^>]*\/>/);
  const corpo = svg.slice(ini + (fundo ? fundo[0].length : 0), fim);
  const base = fundo ? fundo[0].replace(/fill="[^"]*"/, `fill="${COR.FUNDO}"`) : "";
  return svg.slice(0, ini) + base + `<g opacity="0.25">${corpo}</g><rect x="30" y="8" width="84" height="24" rx="12" fill="${COR.TRILHO}"/>` + texto(aviso, COR.CREME, { y: 25, tam: 14 }) + "</svg>";
}
var GLIFO_MENU = {
  modelo: (c) => linha("M72 32 L104 48 L72 64 L40 48 Z", c, 7) + linha("M40 62 L72 78 L104 62", c, 7) + linha("M40 76 L72 92 L104 76", c, 7),
  esforco: (c) => linha("M38 84 A36 36 0 0 1 106 84", c) + linha("M72 84 L92 56", c) + `<circle cx="72" cy="84" r="6" fill="${c}"/>`,
  modo: (c) => linha("M42 46 H96 L84 34 M102 76 H48 L60 88", c)
};
function opcaoMenu(menu, n) {
  const g = GLIFO_MENU[menu] ? `<g transform="translate(8 4) scale(0.32)">${GLIFO_MENU[menu](COR.CINZA)}</g>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 144" width="144" height="144"><rect width="144" height="144" rx="24" fill="${COR.FUNDO}"/>` + g + texto(String(n), COR.CREME, { y: 74, tam: 62 }) + "</svg>";
}
var NAV_MENU = {
  subir: "M72 76 V28 M52 48 L72 28 L92 48",
  descer: "M72 28 V76 M52 56 L72 76 L92 56",
  escolher: "M100 28 V54 H46 M60 40 L46 54 L60 68"
};
function navMenu(menu, tipo) {
  const g = GLIFO_MENU[menu] || (() => "");
  const corpo = tipo === "abrir" ? `<g transform="translate(14.4 -8) scale(0.8)">${g(COR.CREME)}</g>` : `<g transform="translate(8 4) scale(0.32)">${g(COR.CINZA)}</g>` + linha(NAV_MENU[tipo] || "", COR.CREME, 10);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 144" width="144" height="144"><rect width="144" height="144" rx="24" fill="${COR.FUNDO}"/>` + corpo + "</svg>";
}

// src/estado.js
import fs2 from "node:fs";
import path from "node:path";
var MIN = 60 * 1e3;
var HORA = 60 * MIN;
var VELHO = 12 * HORA;
var TRAVADO = 30 * MIN;
var PRIORIDADE = { notification: 6, error: 5, attention: 4, working: 3, thinking: 3, sweeping: 2, idle: 1 };
var VISUAL = {
  notification: "esperando",
  attention: "pronto",
  working: "trabalhando",
  thinking: "trabalhando",
  sweeping: "compactando",
  error: "erro",
  idle: "ociosa"
};
function lerPasta(dir) {
  let nomes = [];
  try {
    nomes = fs2.readdirSync(dir).filter((n) => n.endsWith(".json"));
  } catch {
    return [];
  }
  const out = [];
  for (const n of nomes) {
    try {
      out.push(JSON.parse(fs2.readFileSync(path.join(dir, n), "utf8")));
    } catch {
    }
  }
  return out;
}
function lerJson(arquivo) {
  try {
    return JSON.parse(fs2.readFileSync(arquivo, "utf8"));
  } catch {
    return null;
  }
}
var nomeProjeto = (cwd) => cwd ? path.basename(cwd) : "";
var cacheTranscricao = /* @__PURE__ */ new Map();
function tokensDaTranscricao(arquivo) {
  let st;
  try {
    st = fs2.statSync(arquivo);
  } catch {
    return null;
  }
  const c = cacheTranscricao.get(arquivo);
  if (c && c.mtime === st.mtimeMs && c.tamanho === st.size) return c.r;
  let tokens = null, modelo = "";
  try {
    const ler2 = Math.min(st.size, 512 * 1024);
    const fd = fs2.openSync(arquivo, "r");
    const buf = Buffer.alloc(ler2);
    fs2.readSync(fd, buf, 0, ler2, st.size - ler2);
    fs2.closeSync(fd);
    const linhas = buf.toString("utf8").split("\n");
    for (let i = linhas.length - 1; i >= 0 && tokens === null; i--) {
      if (!linhas[i].includes('"usage"')) continue;
      let d;
      try {
        d = JSON.parse(linhas[i]);
      } catch {
        continue;
      }
      const u = d?.message?.usage;
      if (d.type !== "assistant" || d.isSidechain || !u) continue;
      tokens = (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0);
      modelo = d.message.model || "";
    }
  } catch {
  }
  const r = tokens === null ? null : { tokens, modelo };
  cacheTranscricao.set(arquivo, { mtime: st.mtimeMs, tamanho: st.size, r });
  return r;
}
var cacheTitulo = /* @__PURE__ */ new Map();
var PESO_TITULO = { "custom-title": 4, "ai-title": 3, title: 3, summary: 2 };
function lerTrecho(fd, inicio, tamanho) {
  const buf = Buffer.alloc(tamanho);
  fs2.readSync(fd, buf, 0, tamanho, inicio);
  return buf.toString("utf8").split("\n");
}
function textoDoUsuario(d) {
  if (d.type !== "user" || d.isMeta || d.isSidechain) return "";
  const c = d.message?.content;
  const t = typeof c === "string" ? c : Array.isArray(c) ? c.find((x) => x?.type === "text")?.text || "" : "";
  if (!t || t.startsWith("<") || t.startsWith("/")) return "";
  return t.replace(/\s+/g, " ").trim();
}
function tituloDaTranscricao(arquivo) {
  let st;
  try {
    st = fs2.statSync(arquivo);
  } catch {
    return { titulo: "", primeira: "" };
  }
  const c = cacheTitulo.get(arquivo);
  if (c && c.mtime === st.mtimeMs) return c.r;
  let melhor = { peso: 0, titulo: "" };
  let primeira = "";
  try {
    const fd = fs2.openSync(arquivo, "r");
    const cabeca = Math.min(st.size, 128 * 1024);
    const cauda = Math.min(st.size, 512 * 1024);
    const linhas = [...lerTrecho(fd, 0, cabeca), ...st.size > cabeca ? lerTrecho(fd, st.size - cauda, cauda) : []];
    fs2.closeSync(fd);
    for (const l of linhas) {
      if (!l.startsWith("{")) continue;
      const titulo = l.includes("itle") || l.includes('"summary"');
      if (!titulo && primeira) continue;
      let d;
      try {
        d = JSON.parse(l);
      } catch {
        continue;
      }
      if (!primeira) primeira = textoDoUsuario(d);
      const peso = PESO_TITULO[d.type] || 0;
      const t = d.customTitle || d.aiTitle || d.title || d.summary;
      if (peso && typeof t === "string" && t.trim() && peso >= melhor.peso) melhor = { peso, titulo: t.trim() };
    }
  } catch {
  }
  const r = { titulo: melhor.titulo, primeira };
  cacheTitulo.set(arquivo, { mtime: st.mtimeMs, r });
  return r;
}
function nomeSessao(s) {
  const pasta = nomeProjeto(s.cwd);
  const temporaria = !pasta || /^scratch/i.test(pasta);
  const t = s.transcript ? tituloDaTranscricao(s.transcript) : { titulo: "", primeira: "" };
  if (t.titulo) return t.titulo;
  if (temporaria && t.primeira) return t.primeira;
  return pasta || t.primeira;
}
function janelaContexto(tokens, modelo = "") {
  return /1m/i.test(modelo) || tokens > 2e5 ? 1e6 : 2e5;
}
function ler(dir, agora = Date.now()) {
  const sessoes = lerPasta(path.join(dir, "sessions")).filter((s) => s && s.state && agora - (s.updated_at || 0) < VELHO).map((s) => {
    let state = s.state;
    if ((state === "working" || state === "thinking") && agora - s.updated_at > TRAVADO) state = "idle";
    return { ...s, state };
  });
  let status2 = { visual: "ocioso", projeto: "", esperando: 0, app: "", total: 0 };
  if (sessoes.length) {
    const ordenadas = [...sessoes].sort((a, b) => (PRIORIDADE[b.state] || 0) - (PRIORIDADE[a.state] || 0) || (b.updated_at || 0) - (a.updated_at || 0));
    const s = ordenadas[0];
    status2 = {
      visual: VISUAL[s.state] || "ociosa",
      projeto: nomeSessao(s),
      esperando: sessoes.filter((x) => x.state === "notification" || x.state === "attention").length,
      app: s.app || "",
      total: sessoes.length,
      session_id: s.session_id
    };
  }
  const lim = lerJson(path.join(dir, "limits.json"));
  const janela2 = (j) => {
    if (!j || typeof j.pct !== "number") return null;
    if (j.resets_at && j.resets_at <= agora) return null;
    return { pct: j.pct, resets_at: j.resets_at || null };
  };
  const limites = { cinco: janela2(lim?.five_hour), semana: janela2(lim?.seven_day), updated_at: lim?.updated_at || 0 };
  const linhas = lerPasta(path.join(dir, "statusline")).filter((l2) => l2 && agora - (l2.updated_at || 0) < VELHO).sort((a, b) => (b.updated_at || 0) - (a.updated_at || 0));
  const l = linhas[0];
  let contexto2 = l ? { pct: typeof l.context_pct === "number" ? l.context_pct : null, projeto: nomeProjeto(l.cwd), modelo: l.model || "", updated_at: l.updated_at } : null;
  const recente = [...sessoes].sort((a, b) => (b.updated_at || 0) - (a.updated_at || 0))[0];
  if (recente?.transcript && (!contexto2 || contexto2.pct === null || (recente.updated_at || 0) > (contexto2.updated_at || 0) + 5e3)) {
    const t = tokensDaTranscricao(recente.transcript);
    if (t !== null) {
      const modelo = recente.model || t.modelo;
      const janela3 = janelaContexto(t.tokens, modelo);
      contexto2 = { pct: 100 * t.tokens / janela3, tokens: t.tokens, janela: janela3, projeto: nomeSessao(recente), modelo, fonte: "transcricao" };
    }
  }
  return { status: status2, limites, contexto: contexto2, sessoes };
}

// src/sistema.js
import { execFile, spawn } from "node:child_process";
var MAC = process.platform === "darwin";
var WIN = process.platform === "win32";
function osascript(script) {
  return new Promise((ok) => {
    execFile("osascript", ["-e", script], { timeout: 5e3 }, (err, stdout) => ok(err ? null : String(stdout).trim()));
  });
}
function powershell(script) {
  return new Promise((ok) => {
    execFile(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", script],
      { timeout: 8e3, windowsHide: true },
      (err, stdout) => ok(err ? null : String(stdout).trim())
    );
  });
}
var APPS_CLAUDE = ["Claude", "Warp", "stable", "Terminal", "iTerm2", "Code", "Visual Studio Code"];
var APPS_CLAUDE_WIN = ["claude", "warp", "windowsterminal", "code", "powershell", "pwsh", "cmd"];
var PROCESSOS_WIN = { Claude: ["claude"], Warp: ["warp"], Terminal: ["WindowsTerminal", "pwsh", "powershell"] };
var USER32 = `Add-Type -Namespace U -Name W -MemberDefinition '
[DllImport("user32.dll")] public static extern bool SetForegroundWindow(System.IntPtr h);
[DllImport("user32.dll")] public static extern bool ShowWindowAsync(System.IntPtr h, int c);
[DllImport("user32.dll")] public static extern bool IsIconic(System.IntPtr h);
[DllImport("user32.dll")] public static extern System.IntPtr GetForegroundWindow();
[DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(System.IntPtr h, out uint p);
[DllImport("user32.dll")] public static extern void keybd_event(byte k, byte s, uint f, System.UIntPtr e);'`;
var nomesPs = (lista) => lista.map((n) => `'${n.replace(/'/g, "")}'`).join(",");
async function ativarWindows(nome) {
  const procs = PROCESSOS_WIN[nome] || [nome];
  const r = await powershell(`${USER32}
$p = Get-Process -Name ${nomesPs(procs)} -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object -First 1
if (-not $p) { 'nao'; exit }
$h = $p.MainWindowHandle
if ([U.W]::IsIconic($h)) { [U.W]::ShowWindowAsync($h, 9) | Out-Null }
[U.W]::keybd_event(0x12, 0, 0, [UIntPtr]::Zero); [U.W]::keybd_event(0x12, 0, 2, [UIntPtr]::Zero)
if ([U.W]::SetForegroundWindow($h)) { 'ok' } else { 'nao' }`);
  return r === "ok";
}
async function ativarApp(nome) {
  if (!nome) return false;
  if (WIN) return ativarWindows(nome);
  if (!MAC) return false;
  return new Promise((ok) => execFile("open", ["-a", nome], { timeout: 5e3 }, (err) => ok(!err)));
}
async function appNaFrente() {
  if (MAC) return osascript('tell application "System Events" to get name of first application process whose frontmost is true');
  if (WIN) {
    return powershell(`${USER32}
$id = 0; [U.W]::GetWindowThreadProcessId([U.W]::GetForegroundWindow(), [ref]$id) | Out-Null
(Get-Process -Id $id).ProcessName`);
  }
  return null;
}
async function digitarComando(comando2) {
  if (!MAC && !WIN) return "sem-suporte";
  const frente = await appNaFrente();
  if (frente === null) return "erro";
  if (WIN) {
    if (!APPS_CLAUDE_WIN.includes(frente.toLowerCase())) return "outro-app";
    const txt2 = comando2.replace(/[+^%~(){}[\]]/g, (c) => `{${c}}`).replace(/'/g, "''");
    const r2 = await powershell(`Add-Type -AssemblyName System.Windows.Forms
[System.Windows.Forms.SendKeys]::SendWait('${txt2}'); Start-Sleep -Milliseconds 350
[System.Windows.Forms.SendKeys]::SendWait('{ENTER}'); 'ok'`);
    return r2 === "ok" ? "ok" : "erro";
  }
  if (!APPS_CLAUDE.includes(frente)) return "outro-app";
  const txt = comando2.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const r = await osascript(`tell application "System Events"
  keystroke "${txt}"
  delay 0.35
  key code 36
end tell
return "ok"`);
  return r === "ok" ? "ok" : "erro";
}
async function trocarSessao(direcao) {
  if (!MAC && !WIN) return "sem-suporte";
  const frente = await appNaFrente();
  if (frente === null) return "erro";
  const tecla2 = direcao > 0 ? "]" : "[";
  if (WIN) {
    if (frente.toLowerCase() !== "claude") return "outro-app";
    const r2 = await powershell(`Add-Type -AssemblyName System.Windows.Forms
[System.Windows.Forms.SendKeys]::SendWait('^+{${tecla2}}'); 'ok'`);
    return r2 === "ok" ? "ok" : "erro";
  }
  if (frente !== "Claude") return "outro-app";
  const r = await osascript(`tell application "System Events" to keystroke "${tecla2}" using {command down, shift down}
return "ok"`);
  return r === "ok" ? "ok" : "erro";
}
var MENUS = {
  modelo: { mods: ["cmd", "shift"], tecla: "i" },
  esforco: { mods: ["cmd", "shift"], tecla: "e", soCode: true },
  modo: { mods: ["cmd", "shift"], tecla: "m", soCode: true }
};
var numeroWin = (n) => `[U.W]::keybd_event(${48 + n}, ${n + 1}, 0, [UIntPtr]::Zero); Start-Sleep -Milliseconds 30; [U.W]::keybd_event(${48 + n}, ${n + 1}, 2, [UIntPtr]::Zero)`;
var NUMERO_MAC = [29, 18, 19, 20, 21, 23, 22, 26, 28, 25];
async function escolherNoMenu(menu, opcao, { jaAberto = false } = {}) {
  const m = MENUS[menu];
  const n = Number(opcao);
  if (!m || !Number.isInteger(n) || n < 0 || n > 9) return "invalido";
  if (!MAC && !WIN) return "sem-suporte";
  const frente = await appNaFrente();
  if (frente === null) return "erro";
  if (WIN) {
    if (frente.toLowerCase() !== "claude") return "outro-app";
    const mod = m.mods.map((x) => ({ cmd: "^", ctrl: "^", shift: "+", alt: "%" })[x]).join("");
    const passos2 = [];
    if (!jaAberto) passos2.push(`[System.Windows.Forms.SendKeys]::SendWait('${mod}${m.tecla}')`);
    if (n) passos2.push(`${jaAberto ? "" : "Start-Sleep -Milliseconds 350; "}${numeroWin(n)}`);
    const r2 = await powershell(`Add-Type -AssemblyName System.Windows.Forms
${USER32}
${passos2.join("\n")}
'ok'`);
    return r2 === "ok" ? "ok" : "erro";
  }
  if (frente !== "Claude") return "outro-app";
  const usando = m.mods.map((x) => ({ cmd: "command down", ctrl: "control down", shift: "shift down", alt: "option down" })[x]).join(", ");
  const passos = [];
  if (!jaAberto) passos.push(`  keystroke "${m.tecla}" using {${usando}}`);
  if (n) passos.push(`${jaAberto ? "" : "  delay 0.35\n"}  key code ${NUMERO_MAC[n]}`);
  const r = await osascript(`tell application "System Events"
${passos.join("\n")}
end tell
return "ok"`);
  return r === "ok" ? "ok" : "erro";
}
async function navegarNoMenu(tipo, { escolher = false, abrirAntes = null } = {}) {
  const WINK = { subir: "{UP}", descer: "{DOWN}", escolher: "{ENTER}", fechar: "{ESC}" };
  const MACK = { subir: 126, descer: 125, escolher: 36, fechar: 53 };
  if (!WINK[tipo]) return "invalido";
  if (!MAC && !WIN) return "sem-suporte";
  const m = abrirAntes ? MENUS[abrirAntes] : null;
  const frente = await appNaFrente();
  if (frente === null) return "erro";
  if (WIN) {
    if (frente.toLowerCase() !== "claude") return "outro-app";
    const passos2 = [];
    if (m) passos2.push(`[System.Windows.Forms.SendKeys]::SendWait('${m.mods.map((x) => ({ cmd: "^", ctrl: "^", shift: "+", alt: "%" })[x]).join("")}${m.tecla}'); Start-Sleep -Milliseconds 350`);
    passos2.push(`[System.Windows.Forms.SendKeys]::SendWait('${WINK[tipo]}')`);
    if (escolher) passos2.push("Start-Sleep -Milliseconds 150; [System.Windows.Forms.SendKeys]::SendWait('{ENTER}')");
    const r2 = await powershell(`Add-Type -AssemblyName System.Windows.Forms
${passos2.join("\n")}
'ok'`);
    return r2 === "ok" ? "ok" : "erro";
  }
  if (frente !== "Claude") return "outro-app";
  const passos = [];
  if (m) passos.push(`  keystroke "${m.tecla}" using {${m.mods.map((x) => ({ cmd: "command down", ctrl: "control down", shift: "shift down", alt: "option down" })[x]).join(", ")}}
  delay 0.35`);
  passos.push(`  key code ${MACK[tipo]}`);
  if (escolher) passos.push("  delay 0.15\n  key code 36");
  const r = await osascript(`tell application "System Events"
${passos.join("\n")}
end tell
return "ok"`);
  return r === "ok" ? "ok" : "erro";
}
var VIGIA_WIN = (pai) => `Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
$A = [System.Windows.Automation.AutomationElement]
$cond = New-Object System.Windows.Automation.AndCondition (
  (New-Object System.Windows.Automation.PropertyCondition ($A::NameProperty, 'Code')),
  (New-Object System.Windows.Automation.PropertyCondition ($A::ControlTypeProperty, [System.Windows.Automation.ControlType]::RadioButton)))
$sel = [System.Windows.Automation.SelectionItemPattern]::Pattern
$ultimo = ''
while ($true) {
  if (-not (Get-Process -Id ${pai} -ErrorAction SilentlyContinue)) { exit }
  $s = '?'; $espera = 1500
  try {
    $p = Get-Process claude -ErrorAction SilentlyContinue | Where-Object MainWindowHandle -ne 0 | Select-Object -First 1
    if ($p) {
      $todos = $A::FromHandle($p.MainWindowHandle).FindAll([System.Windows.Automation.TreeScope]::Descendants, $cond)
      if ($todos.Count -gt 0) {
        $s = 'outra'
        foreach ($e in $todos) { if ($e.GetCurrentPattern($sel).Current.IsSelected) { $s = 'code' } }
      } else { $espera = 3000 }
    } else { $espera = 3000 }
  } catch { }
  if ($s -ne $ultimo) { [Console]::Out.WriteLine($s); [Console]::Out.Flush(); $ultimo = $s }
  Start-Sleep -Milliseconds $espera
}`;
function vigiarAba(aoMudar) {
  const fixo = process.env.CLAUDE_STATUS_ABA;
  if (fixo) {
    setImmediate(() => aoMudar(fixo === "code" || fixo === "outra" ? fixo : null));
    return () => {
    };
  }
  if (!WIN) return () => {
  };
  let proc = null, parado = false, falhas = 0;
  const iniciar = () => {
    if (parado) return;
    proc = spawn(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", VIGIA_WIN(process.pid)],
      { windowsHide: true, stdio: ["ignore", "pipe", "ignore"] }
    );
    let resto = "";
    proc.stdout.on("data", (d) => {
      falhas = 0;
      const linhas = (resto + d).split(/\r?\n/);
      resto = linhas.pop();
      for (const l of linhas) aoMudar(l.trim() === "code" || l.trim() === "outra" ? l.trim() : null);
    });
    proc.on("error", () => {
    });
    proc.on("exit", () => {
      aoMudar(null);
      if (!parado && falhas++ < 5) setTimeout(iniciar, 5e3 * falhas);
    });
  };
  iniciar();
  const parar = () => {
    parado = true;
    try {
      proc?.kill();
    } catch {
    }
  };
  process.on("exit", parar);
  return parar;
}

// src/comandos.js
var COMANDOS = [
  { texto: "/compact", partes: ["com", "pact"] },
  { texto: "/clear", partes: ["cle", "ar"] },
  { texto: "/context", partes: ["con", "text"] },
  { texto: "/usage", partes: ["us", "age"] },
  { texto: "/code-review", partes: ["re", "view"] },
  { texto: "/simplify", partes: ["simp", "lify"] },
  { texto: "/resume", partes: ["re", "sume"] },
  { texto: "Fa\xE7a commit das mudan\xE7as", partes: ["com", "mit"] }
];
var normalizar = (i) => (i % COMANDOS.length + COMANDOS.length) % COMANDOS.length;
function giro(jsn) {
  const r = String(jsn?.rotateEvent ?? jsn?.param?.rotateEvent ?? jsn?.rotate ?? "").replace(/[—–]/g, "-").toLowerCase();
  if (r === "left" || r === "leftrotate") return { passo: -1, apertado: false };
  if (r === "right" || r === "rightrotate") return { passo: 1, apertado: false };
  if (r === "hold-left") return { passo: -1, apertado: true };
  if (r === "hold-right") return { passo: 1, apertado: true };
  return null;
}

// src/uso-conta.js
import { execFile as execFile2 } from "node:child_process";
import fs3 from "node:fs";
import os from "node:os";
import path2 from "node:path";
var URL_USO = "https://api.anthropic.com/api/oauth/usage";
var INTERVALO = 5 * 60 * 1e3;
var ESPERA_MAX = 60 * 60 * 1e3;
function tokenDoArquivo() {
  const base = process.env.CLAUDE_CONFIG_DIR || path2.join(os.homedir(), ".claude");
  try {
    const j = JSON.parse(fs3.readFileSync(path2.join(base, ".credentials.json"), "utf8"));
    return j?.claudeAiOauth?.accessToken || null;
  } catch {
    return null;
  }
}
function tokenDoKeychain() {
  return new Promise((ok) => {
    const conta = process.env.USER || os.userInfo().username;
    execFile2(
      "/usr/bin/security",
      ["find-generic-password", "-s", "Claude Code-credentials", "-a", conta, "-w"],
      { timeout: 1e4 },
      (err, stdout) => {
        if (err) return ok(null);
        try {
          ok(JSON.parse(String(stdout).trim())?.claudeAiOauth?.accessToken || null);
        } catch {
          ok(null);
        }
      }
    );
  });
}
async function lerToken() {
  return tokenDoArquivo() || (process.platform === "darwin" ? await tokenDoKeychain() : null);
}
var janela = (j) => {
  if (!j || typeof j.utilization !== "number") return null;
  const t = j.resets_at ? Date.parse(j.resets_at) : NaN;
  return { pct: j.utilization, resets_at: isNaN(t) ? null : t };
};
var ultimo = null;
var resumo = "";
var ultimoResultado = () => ultimo;
async function atualizarUso(dir) {
  const r = await consultar(dir).catch((e) => `erro: ${e.message}`);
  ultimo = r === "ok" || !String(r).startsWith("http-429") ? r : "http-429";
  return ultimo;
}
var retryAfter = 0;
var agenda = (dir) => path2.join(dir, "uso-conta.json");
function lerAgenda(dir) {
  try {
    return JSON.parse(fs3.readFileSync(agenda(dir), "utf8"));
  } catch {
    return {};
  }
}
function gravarAgenda(dir, a) {
  try {
    fs3.mkdirSync(dir, { recursive: true });
    fs3.writeFileSync(agenda(dir), JSON.stringify(a));
  } catch {
  }
}
async function consultar(dir) {
  const token = await lerToken();
  if (!token) return "sem-login";
  let r;
  try {
    r = await fetch(URL_USO, {
      headers: { Authorization: `Bearer ${token}`, "anthropic-beta": "oauth-2025-04-20" },
      signal: AbortSignal.timeout(1e4)
    });
  } catch {
    return "sem-rede";
  }
  if (r.status === 401 || r.status === 403) return "login-expirado";
  if (r.status === 429) {
    retryAfter = Number(r.headers.get("retry-after")) || 0;
    return "http-429";
  }
  if (!r.ok) return `http-${r.status}`;
  const j = await r.json().catch(() => null);
  if (!j) return "resposta-invalida";
  const limites = { five_hour: janela(j.five_hour), seven_day: janela(j.seven_day), updated_at: Date.now(), fonte: "conta" };
  resumo = `campos=${Object.keys(j).join(",")} 5h=${JSON.stringify(j.five_hour)} semana=${j.seven_day?.utilization}`;
  const arq = path2.join(dir, "limits.json");
  fs3.mkdirSync(dir, { recursive: true });
  fs3.writeFileSync(`${arq}.tmp`, JSON.stringify(limites));
  fs3.renameSync(`${arq}.tmp`, arq);
  return "ok";
}
function iniciarUsoConta(dir, ligado, log2 = () => {
}) {
  let anterior = "";
  const ciclo = async () => {
    if (!ligado()) return;
    const a = lerAgenda(dir);
    if (Date.now() < (a.proxima || 0)) return;
    const r = await atualizarUso(dir);
    const falhas429 = r === "http-429" ? (a.falhas429 || 0) + 1 : 0;
    const espera = r === "http-429" ? Math.min(ESPERA_MAX, Math.max(retryAfter * 1e3, 10 * 60 * 1e3 * 2 ** (falhas429 - 1))) : INTERVALO;
    gravarAgenda(dir, { proxima: Date.now() + espera, falhas429 });
    const msg = `uso pela conta: ${r} ${resumo} pr\xF3xima em ${Math.round(espera / 6e4)} min`;
    if (msg !== anterior) {
      log2(msg);
      anterior = msg;
    }
  };
  ciclo();
  return setInterval(ciclo, 60 * 1e3);
}

// com.ulanzi.claudestatus.ulanziPlugin/hooks/integracao.mjs
import fs4 from "node:fs";
import os2 from "node:os";
import path3 from "node:path";
var VERSAO = 1;
var MARCA_HOOK = "ulanzi-hook.mjs";
var MARCA_STATUS = "ulanzi-statusline.mjs";
var EVENTOS = ["SessionStart", "UserPromptSubmit", "PreToolUse", "PostToolUse", "Notification", "Stop", "PreCompact", "SessionEnd"];
function caminhos() {
  const base = process.env.CLAUDE_CONFIG_DIR || path3.join(os2.homedir(), ".claude");
  const dir = path3.join(base, "ulanzi");
  return {
    base,
    dir,
    bin: path3.join(dir, "bin"),
    settings: path3.join(base, "settings.json"),
    config: path3.join(dir, "config.json")
  };
}
var aspas = (p) => `"${p}"`;
function lerJson2(arquivo, padrao) {
  let texto2;
  try {
    texto2 = fs4.readFileSync(arquivo, "utf8");
  } catch {
    return padrao;
  }
  if (!texto2.trim()) return padrao;
  return JSON.parse(texto2);
}
function gravarJson(arquivo, obj) {
  fs4.mkdirSync(path3.dirname(arquivo), { recursive: true });
  const tmp = `${arquivo}.ulanzi.tmp`;
  fs4.writeFileSync(tmp, JSON.stringify(obj, null, 2) + "\n");
  fs4.renameSync(tmp, arquivo);
}
var ehNosso = (h, marca) => typeof h?.command === "string" && h.command.includes(marca);
function tirarNossosHooks(settings) {
  if (!settings.hooks || typeof settings.hooks !== "object") return;
  for (const ev of Object.keys(settings.hooks)) {
    const grupos = Array.isArray(settings.hooks[ev]) ? settings.hooks[ev] : [];
    const limpos = grupos.map((g) => ({ ...g, hooks: (g.hooks || []).filter((h) => !ehNosso(h, MARCA_HOOK)) })).filter((g) => g.hooks.length > 0);
    if (limpos.length) settings.hooks[ev] = limpos;
    else delete settings.hooks[ev];
  }
  if (!Object.keys(settings.hooks).length) delete settings.hooks;
}
function verificar() {
  const c = caminhos();
  let settings = {};
  try {
    settings = lerJson2(c.settings, {});
  } catch {
    return { instalado: false, erro: "settings.json inv\xE1lido" };
  }
  const hooks = EVENTOS.filter((ev) => (settings.hooks?.[ev] || []).some((g) => (g.hooks || []).some((h) => ehNosso(h, MARCA_HOOK))));
  const statusline = ehNosso(settings.statusLine, MARCA_STATUS);
  let config = {};
  try {
    config = lerJson2(c.config, {});
  } catch {
  }
  const nodeOk = !config.node || fs4.existsSync(config.node);
  return {
    instalado: hooks.length === EVENTOS.length && statusline && nodeOk,
    hooks: hooks.length,
    totalHooks: EVENTOS.length,
    statusline,
    nodeOk,
    config
  };
}
function instalar(origem, node = process.execPath) {
  const c = caminhos();
  const settings = lerJson2(c.settings, {});
  if (typeof settings !== "object" || Array.isArray(settings)) throw new Error("settings.json n\xE3o \xE9 um objeto JSON");
  fs4.mkdirSync(c.bin, { recursive: true });
  for (const f of [MARCA_HOOK, MARCA_STATUS]) fs4.copyFileSync(path3.join(origem, f), path3.join(c.bin, f));
  let backup = null;
  if (fs4.existsSync(c.settings)) {
    const carimbo = (/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-");
    backup = `${c.settings}.antes-ulanzi-${carimbo}`;
    fs4.copyFileSync(c.settings, backup);
  }
  const cmdHook = `${aspas(node)} ${aspas(path3.join(c.bin, MARCA_HOOK))}`;
  const cmdStatus = `${aspas(node)} ${aspas(path3.join(c.bin, MARCA_STATUS))}`;
  tirarNossosHooks(settings);
  settings.hooks = settings.hooks || {};
  for (const ev of EVENTOS) {
    settings.hooks[ev] = settings.hooks[ev] || [];
    settings.hooks[ev].push({ hooks: [{ type: "command", command: cmdHook, timeout: 10 }] });
  }
  let config = {};
  try {
    config = lerJson2(c.config, {});
  } catch {
  }
  if (settings.statusLine && !ehNosso(settings.statusLine, MARCA_STATUS)) config.statusline_anterior = settings.statusLine;
  settings.statusLine = { type: "command", command: cmdStatus, padding: 0 };
  config.versao = VERSAO;
  config.node = node;
  config.instalado_em = (/* @__PURE__ */ new Date()).toISOString();
  gravarJson(c.config, config);
  gravarJson(c.settings, settings);
  return { backup, settings: c.settings, node };
}
function remover() {
  const c = caminhos();
  const settings = lerJson2(c.settings, {});
  let backup = null;
  if (fs4.existsSync(c.settings)) {
    const carimbo = (/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-");
    backup = `${c.settings}.antes-remover-ulanzi-${carimbo}`;
    fs4.copyFileSync(c.settings, backup);
  }
  tirarNossosHooks(settings);
  let config = {};
  try {
    config = lerJson2(c.config, {});
  } catch {
  }
  if (ehNosso(settings.statusLine, MARCA_STATUS)) {
    if (config.statusline_anterior) settings.statusLine = config.statusline_anterior;
    else delete settings.statusLine;
  }
  gravarJson(c.settings, settings);
  fs4.rmSync(c.bin, { recursive: true, force: true });
  fs4.rmSync(c.config, { force: true });
  return { backup, settings: c.settings };
}

// src/app.js
var UUID = "com.evandrobm.ulanzi.claudestatus";
var ACAO = {
  status: `${UUID}.status`,
  uso: `${UUID}.uso`,
  contexto: `${UUID}.contexto`,
  comandos: `${UUID}.comandos`,
  dial: `${UUID}.dial`,
  menu: `${UUID}.menu`
};
var TIPO = Object.fromEntries(Object.entries(ACAO).map(([k, v]) => [v, k]));
var RAIZ = path4.resolve(path4.dirname(fileURLToPath(import.meta.url)), "..");
var PASTA_HOOKS = path4.join(RAIZ, "hooks");
var Api = class extends UlanziApi {
  send(cmd, params) {
    const ws = this.websocket;
    if (ws && ws.readyState === 1) ws.send(JSON.stringify({ cmd, uuid: this.uuid, key: this.key, actionid: this.actionid, ...params }));
  }
};
var ARGS = process.argv.slice(2);
var $UD = new Api();
var teclas = /* @__PURE__ */ new Map();
var estado = null;
var quadro = 0;
var integracao = { instalado: false };
function log(msg) {
  try {
    $UD.logMessage(String(msg), "info");
  } catch {
  }
}
var MOTIVO_USO = { "sem-login": "sem login", "login-expirado": "login vencido", "sem-rede": "sem internet", "http-429": "aguardando" };
function resultadoUso() {
  const lim = (estado || ler(caminhos().dir)).limites;
  if (lim.updated_at && Date.now() - lim.updated_at < 10 * 60 * 1e3) return "ok";
  return ultimoResultado();
}
function motivoSemUso() {
  if (!usoPelaConta()) return "sem dados";
  let r = resultadoUso();
  if (r === "sem-login") {
    try {
      const h = JSON.parse(fs5.readFileSync(path4.join(caminhos().dir, "uso-hook.json"), "utf8"));
      if (h.resultado && h.resultado !== "ok") return /^http-4/.test(h.resultado) ? "sem acesso" : "falhou";
    } catch {
    }
  }
  if (r === null) return "buscando";
  return MOTIVO_USO[r] || (r === "ok" ? "sem dados" : "erro");
}
function svgDa(t) {
  const dados = estado || ler(caminhos().dir);
  if (t.tipo === "status") {
    if (!integracao.instalado && dados.sessoes.length === 0) return status("configurar");
    const s = dados.status;
    const anima = s.visual === "trabalhando" || s.visual === "esperando";
    return status(s.visual, { projeto: s.projeto, esperando: s.esperando, quadro: anima ? quadro : 0 });
  }
  if (t.tipo === "uso") {
    const semana = t.settings.janela === "semana";
    const j = semana ? dados.limites.semana : dados.limites.cinco;
    return uso(semana ? "semana" : "5h", j ? j.pct : null, j?.zerou ? "zerou" : tempoAte(j?.resets_at), j ? "" : motivoSemUso());
  }
  if (t.tipo === "comandos") {
    const c = COMANDOS[indiceComando()];
    return comando(c.partes, indiceComando(), COMANDOS.length, Date.now() < destaqueAte);
  }
  if (t.tipo === "menu") return desenhoMenu(t);
  if (t.tipo === "contexto") {
    const c = dados.contexto;
    const svg = contexto(c ? c.pct : null, c?.projeto || "contexto", c?.tokens || null);
    return aba === "outra" ? apagada(svg, "s\xF3 Code") : svg;
  }
  return null;
}
var aba = null;
var foraDoCode = (t) => !!MENUS[t.settings.menu]?.soCode && aba === "outra";
function desenhoMenu(t) {
  const n = Number(t.settings.opcao);
  const nav = t.settings.navegar;
  let svg = null;
  if (nav) svg = navMenu(t.settings.menu, nav);
  else if (Number.isInteger(n) && n >= 1) svg = opcaoMenu(t.settings.menu, n);
  else if (n === 0 && MENUS[t.settings.menu]?.soCode) svg = navMenu(t.settings.menu, "abrir");
  if (!svg) return null;
  return foraDoCode(t) ? apagada(svg, "s\xF3 Code") : svg;
}
function desenhar(context, forcar = false) {
  const t = teclas.get(context);
  if (!t || !t.ativo) return;
  const svg = svgDa(t);
  if (!svg || !forcar && svg === t.ultimaImagem) return;
  t.ultimaImagem = svg;
  $UD.setBaseDataIcon(context, paraDataUrl(svg), "");
}
function desenharTodas(forcar = false) {
  for (const ctx of teclas.keys()) desenhar(ctx, forcar);
}
function atualizar() {
  try {
    estado = ler(caminhos().dir);
  } catch (e) {
    log(`leitura falhou: ${e.message}`);
  }
  quadro = (quadro + 1) % 2;
  desenharTodas();
}
function conferirIntegracao() {
  try {
    integracao = verificar();
    if (!integracao.nodeOk && integracao.hooks > 0) {
      instalar(PASTA_HOOKS);
      integracao = verificar();
      log("integra\xE7\xE3o reinstalada com o Node atual do Studio");
    }
    if (integracao.hooks > 0) atualizarScripts();
  } catch (e) {
    integracao = { instalado: false, erro: e.message };
  }
}
function atualizarScripts() {
  for (const f of ["ulanzi-hook.mjs", "ulanzi-statusline.mjs"]) {
    const novo = path4.join(PASTA_HOOKS, f), atual = path4.join(caminhos().bin, f);
    try {
      if (fs5.readFileSync(novo, "utf8") !== fs5.readFileSync(atual, "utf8")) {
        fs5.copyFileSync(novo, atual);
        log(`${f} atualizado`);
      }
    } catch {
    }
  }
}
var ultimoToque = /* @__PURE__ */ new Map();
async function tocar(jsn) {
  const ctx = jsn.context;
  const agora = Date.now();
  if (agora - (ultimoToque.get(ctx) || 0) < 400) return;
  ultimoToque.set(ctx, agora);
  const t = garantir(jsn);
  if (!t) return;
  if (t.tipo === "status") {
    if (!integracao.instalado && (!estado || estado.sessoes.length === 0)) {
      $UD.toast("Conecte ao Claude Code na configura\xE7\xE3o da tecla Status.");
      return;
    }
    if (t.settings.app === "nenhum") return;
    const escolhido = t.settings.app && t.settings.app !== "auto" ? t.settings.app : estado?.status.app || "Claude";
    const ok = await ativarApp(escolhido);
    if (!ok) {
      $UD.showAlert(ctx);
      $UD.toast(`N\xE3o achei a janela do ${escolhido}.`);
    }
    return;
  }
  if (t.tipo === "uso") {
    t.settings.janela = t.settings.janela === "semana" ? "5h" : "semana";
    $UD.setSettings(t.settings, ctx);
    desenhar(ctx, true);
    return;
  }
  if (t.tipo === "comandos") return executarComando(ctx);
  if (t.tipo === "menu") {
    if (foraDoCode(t)) {
      $UD.toast("Esta tecla s\xF3 funciona na aba Code do app Claude.");
      return;
    }
    const menu = t.settings.menu;
    if (abrindo.has(menu)) await abrindo.get(menu);
    const jaAberto = menuAberto.has(menu);
    if (!t.settings.navegar || t.settings.navegar === "escolher") menuAberto.delete(menu);
    const um = t.settings.navegar === "subir" || t.settings.navegar === "descer";
    if (um) menuAberto.delete(menu);
    const r = t.settings.navegar ? await navegarNoMenu(t.settings.navegar, { escolher: um, abrirAntes: jaAberto ? null : menu }) : await escolherNoMenu(menu, t.settings.opcao, { jaAberto: jaAberto && Number(t.settings.opcao) > 0 });
    registro(`toque ${menu} ${t.settings.navegar || t.settings.opcao} jaAberto=${jaAberto} -> ${r}`);
    if (r === "outro-app") $UD.toast("Deixe o Claude em primeiro plano.");
    else if (r === "invalido") $UD.toast("Configure o menu e o n\xFAmero da op\xE7\xE3o desta tecla.");
    else if (r === "sem-suporte") $UD.toast("Ainda n\xE3o funciona neste sistema.");
    else if (r === "erro") {
      $UD.showAlert(ctx);
      $UD.toast("N\xE3o consegui apertar as teclas.");
    }
    return;
  }
  if (t.tipo === "contexto") {
    const r = await digitarComando(t.settings.comando || "/compact");
    if (r === "outro-app") $UD.toast("Deixe o Claude em primeiro plano para compactar.");
    else if (r === "sem-suporte") $UD.toast("Compactar pela tecla ainda n\xE3o funciona neste sistema.");
    else if (r === "erro") {
      $UD.showAlert(ctx);
      $UD.toast(process.platform === "darwin" ? "N\xE3o consegui digitar. D\xEA ao Ulanzi Studio acesso em Privacidade e Seguran\xE7a > Acessibilidade." : "N\xE3o consegui digitar o comando.");
    }
  }
}
var destaqueAte = 0;
var indiceComando = () => normalizar(Number(lerConfig().comando) || 0);
function escolherComando(passo) {
  gravarConfig({ comando: normalizar(indiceComando() + passo) });
  for (const [ctx, t] of teclas) if (t.tipo === "comandos") desenhar(ctx);
}
async function executarComando(ctx) {
  const c = COMANDOS[indiceComando()];
  destaqueAte = Date.now() + 500;
  desenharTodas();
  setTimeout(() => desenharTodas(), 600);
  const r = await digitarComando(c.texto);
  if (r === "outro-app") $UD.toast("Deixe o Claude em primeiro plano para rodar o comando.");
  else if (r === "sem-suporte") $UD.toast("Rodar comandos pela tecla ainda n\xE3o funciona neste sistema.");
  else if (r === "erro") {
    if (ctx) $UD.showAlert(ctx);
    $UD.toast("N\xE3o consegui digitar o comando.");
  }
}
var dialApertado = /* @__PURE__ */ new Map();
$UD.on("dialrotate", (jsn) => {
  const t = garantir(jsn);
  if (!t || t.tipo !== "dial") return;
  const g = giro(jsn);
  if (!g) return;
  if (g.apertado) {
    if (dialApertado.has(jsn.context)) dialApertado.set(jsn.context, true);
    trocarSessao(g.passo);
  } else {
    escolherComando(g.passo);
  }
});
$UD.on("dialdown", (jsn) => {
  const t = garantir(jsn);
  if (t?.tipo === "dial") dialApertado.set(jsn.context, false);
});
$UD.on("dialup", (jsn) => {
  const t = garantir(jsn);
  if (t?.tipo !== "dial") return;
  const girou = dialApertado.get(jsn.context);
  dialApertado.delete(jsn.context);
  if (!girou) executarComando(null);
});
var menuAberto = /* @__PURE__ */ new Map();
var abrindo = /* @__PURE__ */ new Map();
var ultimaAbertura = /* @__PURE__ */ new Map();
var pastaAtual = null;
var conectadoEm = Date.now();
$UD.onConnected(() => {
  conectadoEm = Date.now();
});
function registro(msg) {
  try {
    const arq = path4.join(caminhos().dir, "plugin-log.txt");
    let linhas = [];
    try {
      linhas = fs5.readFileSync(arq, "utf8").split("\n").filter(Boolean).slice(-300);
    } catch {
    }
    linhas.push(`${(/* @__PURE__ */ new Date()).toISOString()} ${msg}`);
    fs5.mkdirSync(path4.dirname(arq), { recursive: true });
    fs5.writeFileSync(arq, linhas.join("\n") + "\n");
  } catch {
  }
}
function teclaApareceu(ctx, t, evento) {
  registro(`${evento} ${t.tipo}${t.settings.menu ? " " + t.settings.menu : ""} ${ctx.split("___")[1] || ""}`);
  if (pastaAtual && Date.now() - pastaAtual.desde > 800 && !pastaAtual.contextos.has(ctx)) saiuDaPasta();
  if (pastaAtual && Date.now() - pastaAtual.desde <= 800) pastaAtual.contextos.add(ctx);
  if (t.tipo === "menu" && t.settings.abrePasta) pastaApareceu(ctx, t);
}
function pastaApareceu(ctx, t) {
  const menu = t.settings.menu, agora = Date.now();
  if (agora - conectadoEm < 3e3) return;
  if (agora - (ultimaAbertura.get(menu) || 0) < 1500) return;
  ultimaAbertura.set(menu, agora);
  pastaAtual = { menu, desde: agora, contextos: /* @__PURE__ */ new Set([ctx]) };
  if (foraDoCode(t)) return;
  const p = escolherNoMenu(menu, 0).then((r) => {
    registro(`abrir menu ${menu} -> ${r}`);
    if (r === "ok" && pastaAtual?.menu === menu) menuAberto.set(menu, agora);
  }).finally(() => abrindo.delete(menu));
  abrindo.set(menu, p);
}
function saiuDaPasta() {
  const menu = pastaAtual.menu;
  pastaAtual = null;
  registro(`saiu da pasta ${menu} menuAberto=${menuAberto.has(menu)}`);
  if (!menuAberto.has(menu)) return;
  menuAberto.delete(menu);
  navegarNoMenu("fechar").then((r) => registro(`fechar menu -> ${r}`));
}
function pastaSumiu(ctx, t) {
  registro(`setactive=false ${t.tipo}${t.settings.menu ? " " + t.settings.menu : ""}`);
  if (pastaAtual && pastaAtual.contextos.has(ctx) && t.tipo === "menu" && t.settings.abrePasta) saiuDaPasta();
}
function garantir(jsn) {
  const ctx = jsn.context;
  let t = teclas.get(ctx);
  if (!t) {
    const tipo = TIPO[jsn.uuid];
    if (!tipo) return null;
    t = { tipo, settings: {}, ativo: true, ultimaImagem: null };
    teclas.set(ctx, t);
  }
  if (jsn.param && typeof jsn.param === "object" && Object.keys(jsn.param).length) t.settings = { ...t.settings, ...jsn.param };
  return t;
}
$UD.onConnected(() => {
  conferirIntegracao();
  atualizar();
});
$UD.onAdd((jsn) => {
  const t = garantir(jsn);
  if (!t) return;
  t.ativo = true;
  desenhar(jsn.context, true);
  teclaApareceu(jsn.context, t, "add");
});
$UD.onParamFromApp((jsn) => {
  garantir(jsn);
  desenhar(jsn.context, true);
});
$UD.onParamFromPlugin((jsn) => {
  garantir(jsn);
  desenhar(jsn.context, true);
});
$UD.onDidReceiveSettings((jsn) => {
  const t = garantir(jsn);
  if (t && jsn.settings && typeof jsn.settings === "object") t.settings = { ...t.settings, ...jsn.settings };
  desenhar(jsn.context, true);
});
$UD.onSetActive((jsn) => {
  const t = garantir(jsn);
  if (!t) return;
  t.ativo = !!jsn.active;
  if (t.ativo) {
    desenhar(jsn.context, true);
    teclaApareceu(jsn.context, t, "setactive");
  } else pastaSumiu(jsn.context, t);
});
$UD.onClear((jsn) => {
  for (const p of jsn.param || []) teclas.delete(p.context);
});
$UD.onRun(tocar);
$UD.onKeyDown(tocar);
$UD.onSendToPlugin((jsn) => {
  const pedido = jsn.payload || jsn.param || {};
  const ctx = jsn.context;
  const responder = (extra = {}) => $UD.sendToPropertyInspector({ tipo: "integracao", ...verificarSeguro(), ...extra }, ctx);
  if (pedido.acao === "verificar") return responder({ uso_pela_conta: usoPelaConta(), uso_resultado: usoPelaConta() ? resultadoUso() : null });
  if (pedido.acao === "uso-conta") {
    gravarConfig({ uso_pela_conta: !!pedido.ligado });
    if (!pedido.ligado) return responder({ uso_pela_conta: false });
    atualizarUso(caminhos().dir).then(() => {
      atualizar();
      responder({ uso_pela_conta: true, uso_resultado: resultadoUso() });
    }).catch((e) => responder({ uso_pela_conta: true, uso_resultado: e.message }));
    return;
  }
  if (pedido.acao === "remover") {
    try {
      const r = remover();
      conferirIntegracao();
      desenharTodas(true);
      responder({ mensagem: "removido", backup: r.backup });
    } catch (e) {
      responder({ mensagem: "erro", erro: e.message });
    }
    return;
  }
  if (pedido.acao === "instalar") {
    try {
      const r = instalar(PASTA_HOOKS);
      conferirIntegracao();
      atualizar();
      responder({ mensagem: "ok", backup: r.backup });
      log(`integra\xE7\xE3o instalada; backup: ${r.backup}`);
    } catch (e) {
      responder({ mensagem: "erro", erro: e.message });
    }
  }
});
function lerConfig() {
  try {
    return JSON.parse(fs5.readFileSync(caminhos().config, "utf8"));
  } catch {
    return {};
  }
}
function gravarConfig(mudancas) {
  const c = { ...lerConfig(), ...mudancas };
  fs5.mkdirSync(path4.dirname(caminhos().config), { recursive: true });
  fs5.writeFileSync(caminhos().config, JSON.stringify(c, null, 2) + "\n");
}
var usoPelaConta = () => lerConfig().uso_pela_conta !== false;
function verificarSeguro() {
  try {
    return verificar();
  } catch (e) {
    return { instalado: false, erro: e.message };
  }
}
var tentativas = 0;
function conectar() {
  process.argv = [process.argv[0], process.argv[1], ...ARGS];
  $UD.connect(UUID);
}
var reconexao = null;
$UD.onClose(() => {
  const ws = $UD.websocket;
  if (reconexao || ws && (ws.readyState === 0 || ws.readyState === 1)) return;
  const espera = Math.min(3e4, 1e3 * 2 ** tentativas++);
  reconexao = setTimeout(() => {
    reconexao = null;
    conectar();
  }, espera);
});
$UD.onError(() => {
});
$UD.onConnected(() => {
  tentativas = 0;
});
conectar();
setInterval(atualizar, 1e3);
setInterval(conferirIntegracao, 60 * 1e3);
iniciarUsoConta(caminhos().dir, usoPelaConta, (m) => {
  log(m);
  registro(m);
});
vigiarAba((a) => {
  if (a === aba) return;
  registro(`aba: ${a ?? "?"}`);
  aba = a;
  for (const [ctx, t] of teclas) if (t.tipo === "menu" || t.tipo === "contexto") desenhar(ctx);
});
