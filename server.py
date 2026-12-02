#!/usr/bin/env python3
"""
server.py - Lightweight HTTP Server for Craver Food Delivery App
Runs with standard Python 3 (no third-party dependencies required).
"""

import http.server
import socketserver
import os
import sys
import webbrowser

PORT = 8080
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class CraverHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        # Enable CORS and caching headers for responsive local development
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

def run_server():
    os.chdir(DIRECTORY)
    handler = CraverHTTPRequestHandler
    
    # Try preferred port, or increment if busy
    port = PORT
    for attempt in range(5):
        try:
            with socketserver.TCPServer(("", port), handler) as httpd:
                url = f"http://localhost:{port}"
                print("=" * 60)
                print("  🔥 CRAVER - Gourmet & Express Food Delivery App")
                print("=" * 60)
                print(f"  Serving directory: {DIRECTORY}")
                print(f"  Application URL:   {url}")
                print("  Press Ctrl+C to terminate the server.")
                print("=" * 60)
                
                try:
                    httpd.serve_forever()
                except KeyboardInterrupt:
                    print("\nShutting down Craver server.")
                    break
            return
        except OSError as e:
            if "Address already in use" in str(e) or e.errno == 98 or e.errno == 10048:
                port += 1
            else:
                raise e

if __name__ == '__main__':
    run_server()
