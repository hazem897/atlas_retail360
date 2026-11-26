Set WshShell = CreateObject("WScript.Shell")
WshShell.Run """C:\Program Files\PostgreSQL\18\bin\postgres.exe"" -D ""C:\Program Files\PostgreSQL\18\data""", 0, False
