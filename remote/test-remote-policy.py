import asyncio,sys,socket
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parent))
from server import EgressProxy,BrowserService
class Reader:
 def __init__(self,header=b'',chunks=None):self.header=header;self.chunks=list(chunks or [])
 async def readuntil(self,sep):return self.header
 async def read(self,n):return self.chunks.pop(0) if self.chunks else b''
class Writer:
 def __init__(self):self.data=b'';self.closed=False
 def write(self,data):self.data+=data
 async def drain(self):pass
 def close(self):self.closed=True
async def main():
 proxy=EgressProxy({'allowed.test'})
 loop=asyncio.get_running_loop()
 async def resolve(host,port,**kwargs):return [(socket.AF_INET,socket.SOCK_STREAM,6,'',('93.184.216.34',443))]
 connections=[];up=Writer()
 async def connect(host,port):connections.append((host,port));return Reader(chunks=[b'upstream']),up
 client=Writer();reader=Reader(b'CONNECT allowed.test:443 HTTP/1.1\r\nHost: allowed.test\r\n\r\n',chunks=[b'client'])
 with patch.object(loop,'getaddrinfo',resolve),patch('asyncio.open_connection',connect):await proxy.handle(reader,client)
 assert connections==[('93.184.216.34',443)];assert b'200 Connection Established' in client.data;assert client.closed and up.closed
 for address in ['127.0.0.1','10.0.0.1','169.254.169.254','224.0.0.1','0.0.0.0','::1','fc00::1']:
  async def badresolve(host,port,**kwargs):return [(socket.AF_INET,socket.SOCK_STREAM,6,'',(address,443))]
  client=Writer()
  with patch.object(loop,'getaddrinfo',badresolve),patch('asyncio.open_connection',connect):await proxy.handle(Reader(b'CONNECT allowed.test:443 HTTP/1.1\r\n\r\n'),client)
  assert b'403 Forbidden' in client.data,address
 assert len(connections)==1
 service=BrowserService('x'*32,'https://shell.test',{'allowed.test'})
 for url in ['http://allowed.test','https://allowed.test:444','https://user:pass@allowed.test','file:///etc/passwd','https://evil.test']:
  try:service.validate_url(url);raise AssertionError(url)
  except ValueError:pass
 assert service.validate_url('https://allowed.test/path')=='https://allowed.test/path'
 print('PASS egress policy: public address pinned at connect time, private/link-local/multicast/reserved addresses rejected before connect, credential/non-HTTPS/port/host URL restrictions. Network transport mocked; no public egress compatibility claim.')
asyncio.run(main())
