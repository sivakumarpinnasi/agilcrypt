import hashlib
import ssl
from cryptography.hazmat.primitives.asymmetric import rsa, ec

def legacy_digest(payload: bytes) -> str:
    return hashlib.sha1(payload).hexdigest()

def create_rsa_key():
    return rsa.generate_private_key(public_exponent=65537, key_size=2048)

def create_ec_key():
    return ec.generate_private_key(ec.SECP256R1())

def legacy_ssl_context():
    return ssl.SSLContext(ssl.PROTOCOL_TLSv1_1)
