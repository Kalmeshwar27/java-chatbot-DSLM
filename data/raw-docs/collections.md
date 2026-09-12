# Java Collections Framework

The Java Collections Framework provides a unified architecture for storing and manipulating groups of objects. It includes interfaces, implementations, and algorithms.

## Core Interfaces
- **Collection:** the root interface for most collection types (excluding Map).
- **List:** an ordered collection that allows duplicate elements. Common implementations: ArrayList, LinkedList, Vector.
- **Set:** a collection that does not allow duplicate elements. Common implementations: HashSet, LinkedHashSet, TreeSet.
- **Queue:** a collection designed for holding elements prior to processing, typically FIFO. Common implementations: LinkedList, PriorityQueue, ArrayDeque.
- **Map:** an object that maps keys to values, with no duplicate keys allowed. Common implementations: HashMap, LinkedHashMap, TreeMap, Hashtable. Note: Map does not extend the Collection interface.

## ArrayList vs LinkedList
ArrayList is backed by a dynamic array, offering fast random access (O(1) for get by index) but slower insertions/deletions in the middle (O(n), since elements must shift). LinkedList is backed by a doubly linked list, offering fast insertions/deletions at the ends (O(1)) but slower random access (O(n), since it must traverse from the head or tail). ArrayList is generally preferred unless there are frequent insertions/deletions at arbitrary positions.

## HashMap Internals
A HashMap stores key-value pairs in buckets determined by the hash code of the key. When a key is added, its hashCode() is computed, then reduced to an index within the internal array. Collisions (two keys mapping to the same bucket) are handled by chaining, in modern Java implementations, buckets convert from a linked list to a balanced tree (red-black tree) once a bucket has more than a certain number of entries (8 by default), improving worst-case lookup from O(n) to O(log n). HashMap does not guarantee any order of iteration. LinkedHashMap maintains insertion order, and TreeMap maintains sorted order based on keys (natural ordering or a provided Comparator).

## HashSet vs TreeSet vs LinkedHashSet
- **HashSet:** backed by a HashMap internally, offers O(1) average time for add/remove/contains, no ordering guarantee.
- **LinkedHashSet:** maintains insertion order while still offering near-O(1) performance.
- **TreeSet:** backed by a TreeMap, maintains elements in sorted order, offers O(log n) for add/remove/contains.

## equals() and hashCode()
When using custom objects as keys in a HashMap or elements in a HashSet, it is essential to override both equals() and hashCode() consistently. The general contract states that if two objects are equal according to equals(), they must have the same hashCode(). Failing to do this correctly can cause duplicate entries to appear in sets, or lookups to fail unexpectedly, since the collection may look in the wrong bucket.

## Iterator and ConcurrentModificationException
Iterating over a collection while modifying it directly (e.g., calling list.remove() inside a for-each loop) throws a ConcurrentModificationException, because the collection's internal modification count changes unexpectedly during iteration. The correct approach is to use the Iterator's own remove() method, or use removeIf(), or iterate over a copy of the collection.

## Common Interview Questions
- **When would you use a Set instead of a List?** When you need to guarantee no duplicate elements and don't care about maintaining insertion order (unless using LinkedHashSet or TreeSet).
- **What is the time complexity of common HashMap operations?** Average case O(1) for get, put, and remove, assuming a good hash function and low collision rate. Worst case can degrade to O(log n) with the tree-bucket optimization, or O(n) in older Java versions without that optimization.
- **What is the difference between Comparable and Comparator?** Comparable is implemented by the class itself to define a natural ordering (compareTo method), while Comparator is a separate class used to define custom ordering logic (compare method), useful when you need multiple different sort orders for the same class or can't modify the class itself.
- **Is ArrayList thread-safe?** No. For thread-safe alternatives, use Collections.synchronizedList(), CopyOnWriteArrayList, or concurrent collections from java.util.concurrent.
