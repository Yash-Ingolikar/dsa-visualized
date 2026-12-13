package binarysearch;

/**
 * 74. Search a 2D Matrix (Medium)
 * https://leetcode.com/problems/search-a-2d-matrix/
 *
 * You are given an m x n integer matrix with these properties:
 *   - each row is sorted in non-decreasing order;
 *   - the first integer of each row is greater than the last integer of the previous row.
 * Given an integer target, return true if target is in matrix. Must be O(log(m * n)).
 *
 * Example 1: matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 3  -> true
 * Example 2: same matrix, target = 13 -> false
 *
 * Pattern: the matrix is ONE sorted array of m*n cells read row by row. Index k -> (k / n, k % n).
 */
public class P0074_SearchA2DMatrix {

    /** 1. Scan every cell. Time O(m * n). */
    public static boolean bruteForce(int[][] matrix, int target) {
        for (int[] row : matrix) for (int v : row) if (v == target) return true;
        return false;
    }

    /** 2. Staircase from the top-right corner. Time O(m + n). (The only option for problem 240.) */
    public static boolean staircase(int[][] matrix, int target) {
        int r = 0, c = matrix[0].length - 1;
        while (r < matrix.length && c >= 0) {
            if (matrix[r][c] == target) return true;
            if (matrix[r][c] > target) c--; else r++;
        }
        return false;
    }

    /** 3. Optimal: binary search over the flattened index range [0, m*n - 1]. Time O(log(m*n)). */
    public static boolean searchMatrix(int[][] matrix, int target) {
        int m = matrix.length, n = matrix[0].length;
        int lo = 0, hi = m * n - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int v = matrix[mid / n][mid % n];
            if (v == target) return true;
            if (v < target) lo = mid + 1; else hi = mid - 1;
        }
        return false;
    }

    public static void main(String[] args) {
        int[][] mx = {{1, 3, 5, 7}, {10, 11, 16, 20}, {23, 30, 34, 60}};
        int[] targets = {3, 13, 60, 1, 0, 61};
        boolean[] want = {true, false, true, true, false, false};
        for (int i = 0; i < targets.length; i++) {
            if (bruteForce(mx, targets[i]) != want[i] || staircase(mx, targets[i]) != want[i] || searchMatrix(mx, targets[i]) != want[i])
                throw new AssertionError("case " + i);
        }
        System.out.println("P0074_SearchA2DMatrix: all tests passed");
    }
}
