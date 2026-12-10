"""Pembatas pemakaian sederhana (rate limiting) untuk tamu.

Algoritma "sliding window": untuk setiap alamat IP kita simpan waktu
request-request dalam 1 jam terakhir. Kalau jumlahnya sudah mencapai batas,
request berikutnya ditolak dengan kode 429 (Too Many Requests).

Data disimpan di memori, jadi hilang saat server restart. Untuk satu server
kecil ini sudah cukup; aplikasi besar biasanya memakai Redis.
"""

import threading
import time
from collections import defaultdict, deque

WINDOW_SECONDS = 3600


class RateLimiter:
    def __init__(self) -> None:
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def hit(self, key: str, limit: int) -> tuple[bool, int]:
        """Catat satu request. Return (diizinkan?, detik sampai boleh lagi)."""
        now = time.monotonic()
        with self._lock:
            hits = self._hits[key]
            while hits and hits[0] <= now - WINDOW_SECONDS:
                hits.popleft()
            if len(hits) >= limit:
                return False, int(hits[0] + WINDOW_SECONDS - now) + 1
            hits.append(now)
            return True, 0

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()


guest_limiter = RateLimiter()
