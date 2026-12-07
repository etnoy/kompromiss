"""Services: what Kompromiss does, without Home Assistant.

A service gets the repositories it needs in its constructor, typed by the
Protocols in contracts.py, and decides what to do with the data. Services do
not import Home Assistant, the repositories or each other; when two services
are needed, whoever calls them calls both. tests/test_architecture.py checks
this.
"""
