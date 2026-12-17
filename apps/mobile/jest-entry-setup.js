// Entry tests opt in explicitly when exercising the normal launch.
process.env.EXPO_PUBLIC_KOMI_ENTRY_DEFAULT = '0';
// Only the dedicated tests explicitly mount the new QA shell.
process.env.EXPO_PUBLIC_KOMI_RENAISSANCE_QA = '0';
