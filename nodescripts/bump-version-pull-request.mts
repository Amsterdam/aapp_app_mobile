import {spawnSync} from 'node:child_process'

const VERSION_PATTERN = /^[1-9]\d*\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/

type CommandOptions = {
  captureOutput?: boolean
  description?: string
}

const printUsage = () => {
  console.log('Usage: npm run bump-version -- <version>')
  console.log('Example: npm run bump-version -- 1.29.1')
}

const runCommand = (
  command: string,
  argumentsList: string[],
  options: CommandOptions = {},
) => {
  const result = spawnSync(command, argumentsList, {
    stdio: options.captureOutput ? 'pipe' : 'inherit',
    encoding: 'utf8',
  })

  if (result.error) {
    throw result.error
  }

  if (result.status !== 0) {
    const errorMessage = options.description
      ? `${options.description} failed.`
      : `${command} ${argumentsList.join(' ')} failed.`

    throw new Error(errorMessage)
  }

  return result.stdout ? result.stdout.trim() : ''
}

const getCommandPath = (command: string) => {
  const commandPath = runCommand('/usr/bin/which', [command], {
    captureOutput: true,
    description: `Resolving path for ${command}`,
  })

  if (!commandPath) {
    throw new Error(`Required command is not available: ${command}`)
  }

  return commandPath
}

const ensureCleanWorkingTree = (gitPath: string) => {
  const statusOutput = runCommand(gitPath, ['status', '--porcelain'], {
    captureOutput: true,
    description: 'Checking git status',
  })

  console.log(statusOutput)

  if (
    statusOutput.length > 0 &&
    (statusOutput.includes('package.json') ||
      statusOutput.includes('package-lock.json'))
  ) {
    throw new Error(
      'Working tree is not clean. Commit or stash changes before running this script.',
    )
  }

  const stagedChanges = runCommand(
    gitPath,
    ['diff', '--cached', '--name-only'],
    {
      captureOutput: true,
      description: 'Checking staged changes',
    },
  )

  if (stagedChanges.length > 0) {
    throw new Error(
      'Staged changes found. Commit or unstage changes before running this script.',
    )
  }
}

const ensureOnMainBranch = (gitPath: string) => {
  const currentBranchName = runCommand(gitPath, ['branch', '--show-current'], {
    captureOutput: true,
    description: 'Reading current branch name',
  })

  if (currentBranchName !== 'main') {
    throw new Error(
      `Current branch must be main. Found ${currentBranchName || 'unknown branch'}.`,
    )
  }
}

const ensureBranchDoesNotExist = (gitPath: string, branchName: string) => {
  const localBranchCheck = spawnSync(
    gitPath,
    ['rev-parse', '--verify', branchName],
    {
      stdio: 'ignore',
    },
  )

  if (localBranchCheck.status === 0) {
    throw new Error(`Branch already exists locally: ${branchName}`)
  }
}

const main = () => {
  const requestedVersion = process.argv[2]

  if (
    !requestedVersion ||
    requestedVersion === '--help' ||
    requestedVersion === '-h'
  ) {
    printUsage()
    process.exit(requestedVersion ? 0 : 1)
  }

  if (!VERSION_PATTERN.test(requestedVersion)) {
    throw new Error(`Invalid version: ${requestedVersion}`)
  }

  const gitPath = getCommandPath('git')
  const npmPath = getCommandPath('npm')
  const githubCliPath = getCommandPath('gh')

  ensureCleanWorkingTree(gitPath)
  ensureOnMainBranch(gitPath)

  const branchVersionSegment = requestedVersion.replace(/[^0-9A-Za-z._-]/g, '-')
  const branchName = `chore/bump-version-to-${branchVersionSegment}`
  const pullRequestTitle = `Bump version to ${requestedVersion}`

  ensureBranchDoesNotExist(gitPath, branchName)

  runCommand(gitPath, ['fetch', 'origin', 'main'], {
    description: 'Fetching main from origin',
  })
  const localMainCommit = runCommand(gitPath, ['rev-parse', 'HEAD'], {
    captureOutput: true,
  })
  const remoteMainCommit = runCommand(gitPath, ['rev-parse', 'FETCH_HEAD'], {
    captureOutput: true,
  })
  if (localMainCommit !== remoteMainCommit) {
    throw new Error(
      'Local main differs from origin/main. Synchronize main before retrying.',
    )
  }

  runCommand(gitPath, ['switch', '-c', branchName], {
    description: 'Creating release branch',
  })

  try {
    runCommand(npmPath, ['version', requestedVersion, '--no-git-tag-version'], {
      description: 'Updating package version',
    })

    runCommand(npmPath, ['install'], {
      description: 'Installing dependencies',
    })

    runCommand(gitPath, ['add', 'package.json', 'package-lock.json'], {
      description: 'Staging version changes',
    })

    runCommand(gitPath, ['commit', '-m', pullRequestTitle], {
      description: 'Creating git commit',
    })

    runCommand(gitPath, ['push', '--set-upstream', 'origin', branchName], {
      description: 'Pushing branch to origin',
    })

    runCommand(
      githubCliPath,
      [
        'pr',
        'create',
        '--base',
        'main',
        '--head',
        branchName,
        '--title',
        pullRequestTitle,
        '--body-file',
        '.github/pull_request_template.md',
      ],
      {
        description: 'Creating pull request',
      },
    )
  } catch (error) {
    const currentBranchName = runCommand(
      gitPath,
      ['branch', '--show-current'],
      {
        captureOutput: true,
        description: 'Reading current branch after failure',
      },
    )

    if (currentBranchName === branchName) {
      console.error(
        `The branch ${branchName} was created before the failure occurred.`,
      )
    }

    throw error
  }
}

try {
  main()
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
}
