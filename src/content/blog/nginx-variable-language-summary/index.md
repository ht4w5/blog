---
title: "Nginx Variable Language Summary"
date: 2026-12-03
description: "An incomplete list of Nginx variable names and their meanings."
tags: ["Nginx", "Sysadmin"]
draft: true
---

>Pinned to Nginx `1.31.10`. Source: https://nginx.org/en/docs.

>This list was generated with an LLM and marked fields are verified by me.

## Example Request

```
GET /photos/%63at.jpg?size=small HTTP/1.1 from 203.0.113.7:53442 to www.example.com:443
```

## Variables

### Request line
| Name | Meaning | Since | Example | Manually Verified |
|---|---|---|---|---|
| `$request` | full original request line | - | `GET /photos/%63at.jpg?size=small HTTP/1.1` | false |
| `$request_method` | request method | - | `GET` | false |
| `$uri` / `$document_uri` | current URI, normalized (mutable) | - | `/photos/cat.jpg` | false |
| `$args` / `$query_string` | query arguments | - | `size=small` | false |
| `$arg_name` | value of one query argument | - | `$arg_size` -> `small` | false |
| `$is_args` | `?` if arguments present | - | `?` | false |
| `$request_uri` | full original URI, immutable | - | `/photos/%63at.jpg?size=small` | false |
| `$server_protocol` | request protocol | - | `HTTP/2.0` | false |

### Header fields
| Name | Meaning | Since | Example | Manually Verified |
|---|---|---|---|---|
| `$http_name` | any request header | - | `$http_user_agent` -> `curl/8.5.0` | false |
| `$host` | request-line host / Host header / server name | - | `www.example.com` | false |
| `$content_type` | Content-Type header | - | `application/json` | false |
| `$content_length` | Content-Length header | - | `512` | false |
| `$cookie_name` | the named cookie | - | `$cookie_session_id` -> `abc123` | false |

### Client / connection
| Name | Meaning | Since | Example | Manually Verified |
|---|---|---|---|---|
| `$remote_addr` | client address | - | `203.0.113.7` | false |
| `$binary_remote_addr` | client address, 4/16 raw bytes | - | `\xcb\x00\x71\x07` (binary, log/cache-key use) | false |
| `$remote_port` | client port | - | `53442` | false |
| `$remote_user` | Basic auth user | - | `alice` | false |
| `$connection` | connection serial number | 1.3.8, 1.2.5 | `12345` | false |
| `$connection_requests` | requests on this connection | 1.3.8, 1.2.5 | `7` | false |
| `$connection_time` | connection duration (s, ms resolution) | 1.19.10 | `1.247` | false |
| `$pipe` | pipelined? `p` / `.` | 1.3.12, 1.2.7 | `.` | false |
| `$proxy_protocol_addr` | client addr, PROXY protocol | 1.5.12 | `198.51.100.23` | false |
| `$proxy_protocol_port` | client port, PROXY protocol | 1.11.0 | `44321` | false |
| `$proxy_protocol_server_addr` | server addr, PROXY protocol | 1.17.6 | `192.0.2.1` | false |
| `$proxy_protocol_server_port` | server port, PROXY protocol | 1.17.6 | `443` | false |
| `$proxy_protocol_tlv_name` | PROXY protocol TLV | 1.23.2 | `$proxy_protocol_tlv_ssl_cn` -> `client.example.com` | false |

### Server side
| Name | Meaning | Since | Example | Manually Verified |
|---|---|---|---|---|
| `$scheme` | `http` or `https` | - | `https` | false |
| `$server_name` | matched server name | - | `www.example.com` | false |
| `$hostname` | machine hostname | - | `web-01` | false |
| `$server_addr` | address that accepted request | - | `192.0.2.10` | false |
| `$server_port` | port that accepted request | - | `443` | false |
| `$request_port` | port from URI authority / Host header | 1.29.3 | `8443` | false |
| `$is_request_port` | `:` if `$request_port` non-empty | 1.29.3 | `:` | false |

### Request state / bookkeeping
| Name | Meaning | Since | Example | Manually Verified |
|---|---|---|---|---|
| `$request_id` | random 16-byte hex id | 1.11.0 | `a1b2c3d4e5f60718293a4b5c6d7e8f90` | false |
| `$request_length` | line + headers + body size | 1.3.12, 1.2.7 | `734` | false |
| `$request_time` | since first bytes read | 1.3.9, 1.2.6 | `0.021` | false |
| `$request_completion` | `OK` when complete | - | `OK` | false |
| `$request_body` | body (buffered, proxied locations only) | - | `{"name":"kitty"}` | false |
| `$request_body_file` | temp file with body | - | `/var/lib/nginx/body/0000000001` | false |
| `$request_filename` | path from root/alias + URI | - | `/var/www/html/photos/cat.jpg` | false |
| `$document_root` | root/alias value | - | `/var/www/html` | false |
| `$realpath_root` | root/alias, symlinks resolved | - | `/srv/www/releases/42/html` | false |

### TLS (ngx_http_ssl_module)
| Name | Meaning | Since | Example | Manually Verified |
|---|---|---|---|---|
| `$https` | `on` in SSL mode | - | `on` | false |
| `$ssl_protocol` | negotiated protocol | - | `TLSv1.3` | false |
| `$ssl_cipher` | negotiated cipher | - | `TLS_AES_256_GCM_SHA384` | false |
| `$ssl_session_id` | SSL session id | - | `a3f50b1c…9e2d` | false |
| `$ssl_session_reused` | `r` if session reused, `.` | 1.5.11 | `r` | false |
| `$ssl_ciphers` | client's offered cipher list | 1.11.7 | `TLS_AES_128_GCM_SHA256:TLS_AES_256_GCM_SHA384` | false |
| `$ssl_server_name` | SNI name | 1.7.0 | `api.example.com` | false |
| `$ssl_alpn_protocol` | ALPN-selected protocol | 1.21.4 | `h2` | false |
| `$ssl_sigalg` | client-cert signature algorithm | - | `rsa_pss_rsae_sha256` | false |
| `$ssl_client_cert` | client cert PEM (tab-prefixed lines) | - | `-----BEGIN CERTIFICATE-----\n\tMIID…` | false |
| `$ssl_client_escaped_cert` | client cert PEM, urlencoded | 1.13.5 | `%2D%2D%2D%2DBEGIN%20CERTIFICATE%2D%2D%2D%2D…` | false |
| `$ssl_client_fingerprint` | SHA1 fingerprint of client cert | 1.7.1 | `a94a8fe5ccb19ba61c4c0873d391e987982fbbd3` | false |
| `$ssl_client_i_dn` | issuer DN (RFC 2253) | 1.11.6 | `CN=Example CA,O=Example Org` | false |
| `$ssl_client_s_dn` | subject DN (RFC 2253) | 1.11.6 | `CN=client.example.com` | false |
| `$ssl_client_verify` | cert verification result | - | `SUCCESS` | false |
