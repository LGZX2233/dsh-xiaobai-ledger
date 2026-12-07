"""Static runtime probe for dsh-xiaobai-ledger."""
import sys

assert sys.version_info >= (3, 12)
if "--base" not in sys.argv[1:]:
    import mcp  # noqa: F401
    import project_kernel.interfaces.headless.mcp  # noqa: F401
print(sys.executable)
